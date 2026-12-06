import { NtId } from '../../common/id-generator'
import { PlatformId } from '../../platform'
import { ProjectId } from '../../project'
import { PrincipalType } from './principal-type'

export type WorkerPrincipal = {
    id: NtId
    type: PrincipalType.WORKER
}

export type AnnonymousPrincipal = {
    id: NtId
    type: PrincipalType.UNKNOWN
}

export type ServicePrincipal = {
    id: NtId
    type: PrincipalType.SERVICE
    platform: {
        id: NtId
    }
}

export type UserPrincipal = {
    id: NtId
    type: PrincipalType.USER
    platform: {
        id: NtId
    }
    tokenVersion?: string
}

export type EnginePrincipal = {
    id: NtId
    type: PrincipalType.ENGINE
    projectId: ProjectId
    platform: {
        id: PlatformId
    }
}


export type PrincipalForType<T extends PrincipalType> = Extract<Principal, { type: T }>

export type PrincipalForTypes<R extends readonly PrincipalType[]> = PrincipalForType<R[number]>

export type Principal =
    | WorkerPrincipal
    | AnnonymousPrincipal
    | ServicePrincipal
    | UserPrincipal
    | EnginePrincipal
