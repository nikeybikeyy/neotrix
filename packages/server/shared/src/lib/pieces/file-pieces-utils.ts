import pLimit from 'p-limit'
import { readdir, readFile, stat } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { cwd } from 'node:process'
import { sep } from 'path'
import importFresh from '@activepieces/import-fresh-webpack'
import { Piece, PieceMetadata, pieceTranslation } from '@neotrix/pieces-framework'
import { extractPieceFromModule } from '@neotrix/shared'
import clearModule from 'clear-module'
import { FastifyBaseLogger } from 'fastify'
import { AppSystemProp, environmentVariables } from '../system-props'

const DIST_PIECES_PATH = resolve(cwd(), 'dist', 'packages', 'pieces')
const SOURCE_PIECES_PATH = resolve(cwd(), 'packages', 'pieces')

const distBase = 'C:\\neotrix-main\\dist\\packages'
const aliases: Record<string, string> = {
    '@neotrix/pieces-framework': `${distBase}\\pieces\\community\\framework\\src\\index.js`,
    '@neotrix/pieces-common': `${distBase}\\pieces\\community\\common\\src\\index.js`,
    '@neotrix/shared': `${distBase}\\shared\\src\\index.js`,
    '@neotrix/ee-shared': `${distBase}\\ee\\shared\\src\\index.js`,
}

const Module = require('module')
if (!Module._nt_originalResolveFilename) {
    Module._nt_originalResolveFilename = Module._resolveFilename
    Module._resolveFilename = function (request: string, parent: any, isMain: boolean, options: any) {
        if (request.startsWith('@neotrix/')) {
            const alias = aliases[request]
            if (alias) {
                // Using console.log because local logger might not be available or initialized here
                console.log(`[Module._resolveFilename] Mapping ${request} -> ${alias}`)
                return alias
            }
        }
        return Module._nt_originalResolveFilename.apply(this, arguments)
    }
}
const limit = pLimit(20)

export const filePiecesUtils = (log: FastifyBaseLogger) => ({

    getPackageNameFromFolderPath: async (folderPath: string): Promise<string> => {
        const packageJson = await readFile(join(folderPath, 'package.json'), 'utf-8').then(JSON.parse)
        return packageJson.name
    },

    getProjectJsonFromFolderPath: async (folderPath: string): Promise<string> => {
        return join(folderPath, 'project.json')
    },

    getPieceDependencies: async (folderPath: string): Promise<Record<string, string> | null> => {
        try {
            const packageJson =  await readFile(join(folderPath, 'package.json'), 'utf-8').then(JSON.parse)
            if (!packageJson.dependencies) {
                return null
            }
            return packageJson.dependencies
        }
        catch (e) {
            return null
        }
    },

    findDistPiecePathByPackageName: async (packageName: string): Promise<string | null> => {
        const paths = await findAllPiecesFolder(DIST_PIECES_PATH)
        for (const path of paths) {
            try {
                const packageJsonName = await filePiecesUtils(log).getPackageNameFromFolderPath(path)
                if (packageJsonName === packageName) {
                    return path
                }
            }
            catch (e) {
                log.error({
                    name: 'findDistPiecePathByPackageName',
                    message: JSON.stringify(e),
                }, 'Error finding dist piece path by package name')
            }
        }
        return null
    },

    findSourcePiecePathByPieceName: async (pieceName: string): Promise<string | null> => {
        const piecesPath = await findAllPiecesFolder(SOURCE_PIECES_PATH)
        const piecePath = piecesPath.find((p) => p.endsWith(sep + pieceName))
        return piecePath ?? null
    },

    loadDistPiecesMetadata: async (piecesNames: string[]): Promise<PieceMetadata[]> => {
        try {
            log.info({ DIST_PIECES_PATH, piecesNames }, 'Loading dist pieces metadata');
            const allPaths = await findAllPiecesFolder(DIST_PIECES_PATH);
            log.info({ allPathsCount: allPaths.length }, 'Found paths in dist pieces folder');
            
            const paths = allPaths.filter(path => piecesNames.some(name => path.endsWith(sep + name)))
            log.info({ matchingPaths: paths }, 'Found matching paths for dev pieces');

            const pieces = await Promise.all(paths.map((p) => limit(() => loadPieceFromFolder(p, log))))
            return pieces.filter((p): p is PieceMetadata => p !== null)
        }
        catch (e) {
            const err = e as Error
            log.warn({ name: 'FilePieceMetadataService#loadPiecesFromFolder', message: err.message, stack: err.stack })
            return []
        }
    },

    loadAllDistPiecesMetadata: async (): Promise<PieceMetadata[]> => {
        try {
            log.info({ DIST_PIECES_PATH }, 'Loading ALL dist pieces metadata');
            const allPaths = await findAllPiecesFolder(DIST_PIECES_PATH);
            log.info({ allPathsCount: allPaths.length }, 'Found paths in dist pieces folder');
            
            let successCount = 0
            let failCount = 0
            const pieces = await Promise.all(allPaths.map((p) => limit(async () => {
                const result = await loadPieceFromFolder(p, log)
                if (result) {
                    successCount++
                } else {
                    failCount++
                }
                return result
            })))
            const loaded = pieces.filter((p): p is PieceMetadata => p !== null)
            log.info({ successCount, failCount, totalPaths: allPaths.length }, '[loadAllDistPiecesMetadata] Piece loading summary')
            return loaded
        }
        catch (e) {
            const err = e as Error
            log.warn({ name: 'FilePieceMetadataService#loadAllDistPiecesMetadata', message: err.message, stack: err.stack })
            return []
        }
    },
})

const findAllPiecesFolder = async (folderPath: string): Promise<string[]> => {
    const paths: string[] = []
    const subfolders = ['community', 'custom']
    
    for (const subfolder of subfolders) {
        const fullSubfolderPath = join(folderPath, subfolder)
        try {
            const files = await readdir(fullSubfolderPath)
            for (const file of files) {
                if (file === 'common' || file === 'framework') {
                    continue
                }
                const filePath = join(fullSubfolderPath, file)
                try {
                    const fileStats = await stat(filePath)
                    if (fileStats.isDirectory()) {
                        paths.push(filePath)
                    }
                }
                catch (e) {
                    // Skip if stat fails
                }
            }
        }
        catch (e) {
            // subfolder might not exist
        }
    }
    return paths
}

const loadPieceFromFolder = async (
    folderPath: string,
    log: FastifyBaseLogger,
): Promise<PieceMetadata | null> => {
    const packageJsonPath = join(folderPath, 'package.json')
    const packageJson = importFresh<Record<string, string>>(packageJsonPath)
    const { name: pieceName, version: pieceVersion } = packageJson
    
    // Pieces in dist/ require @neotrix/ framework/common/shared which might not be resolvable 
    // from the piece's folder if it's not and we are in dev.
    // In dev, these are symlinks to the source.
    const indexPath = join(folderPath, 'src', 'index.js')
    let pieceModule: Record<string, unknown>
    try {
        log.info(`[loadPieceFromFolder] Attempting to importFresh from ${indexPath}`)
        clearModule(indexPath)
        pieceModule = importFresh<Record<string, unknown>>(indexPath)
    }
    catch (e) {
        log.error({ indexPath, error: e }, '[loadPieceFromFolder] Failed to import piece')
        return null
    }
    
    log.info(`[loadPieceFromFolder] Attempting to extract piece: ${pieceName}@${pieceVersion} from ${indexPath}`)
    const piece = extractPieceFromModule<Piece>({
        module: pieceModule,
        pieceName,
        pieceVersion,
    })
    log.info(`[loadPieceFromFolder] Successfully extracted piece: ${pieceName}`)
    const originalMetadata = piece.metadata()
    const loadTranslations = environmentVariables.getBooleanEnvironment(AppSystemProp.LOAD_TRANSLATIONS_FOR_DEV_PIECES)
    const i18n = loadTranslations ? await pieceTranslation.initializeI18n(folderPath) : undefined
    const metadata: PieceMetadata = {
        ...originalMetadata,
        name: pieceName,
        version: pieceVersion,
        authors: piece.authors,
        directoryPath: folderPath,
        i18n,
    }

    return metadata
}
