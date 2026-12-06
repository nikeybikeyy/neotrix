import crypto from 'crypto'

// Key must be exactly 64 hex characters (32 bytes / 256 bits)
function getKey(): Buffer {
  const hexKey = process.env.CREDENTIAL_ENCRYPTION_KEY
  if (!hexKey) throw new Error('CREDENTIAL_ENCRYPTION_KEY is not set')
  if (hexKey.length !== 64) {
    throw new Error(
      `CREDENTIAL_ENCRYPTION_KEY must be exactly 64 hex chars (32 bytes). ` +
      `Got ${hexKey.length} chars. Generate with: openssl rand -hex 32`
    )
  }
  return Buffer.from(hexKey, 'hex')
}

// Storage format: "{iv_hex}:{authTag_hex}:{ciphertext_hex}"
export const credentialVault = {
  encrypt(value: unknown): string {
    const plaintext = typeof value === 'string' ? value : JSON.stringify(value)
    const iv = crypto.randomBytes(16)
    const key = getKey()

    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
    const authTag = cipher.getAuthTag()

    return [
      iv.toString('hex'),
      authTag.toString('hex'),
      encrypted.toString('hex'),
    ].join(':')
  },

  decrypt(stored: string): unknown {
    const parts = stored.split(':')
    if (parts.length !== 3) {
      throw new Error('Invalid encrypted credential format')
    }

    const [ivHex, authTagHex, encHex] = parts
    const key = getKey()

    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      key,
      Buffer.from(ivHex, 'hex')
    )
    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'))

    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(encHex, 'hex')),
      decipher.final(),
    ]).toString('utf8')

    try {
      return JSON.parse(decrypted)
    } catch {
      return decrypted
    }
  },

  isEncrypted(value: string): boolean {
    const parts = value.split(':')
    return parts.length === 3 &&
      parts[0].length === 32 &&
      parts[1].length === 32
  },
}
