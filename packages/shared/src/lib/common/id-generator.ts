import { Static, Type } from '@sinclair/typebox'
import { customAlphabet } from 'nanoid'

const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
const ID_LENGTH = 21

export const NtId = Type.String({
    pattern: `^[0-9a-zA-Z]{${ID_LENGTH}}$`,
})

export type NtId = Static<typeof NtId>

export const ntId = customAlphabet(ALPHABET, ID_LENGTH)

export const secureNtId = (length: number) => customAlphabet(ALPHABET, length)()
