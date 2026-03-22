import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

const SALT_BYTES = 16
const KEY_LENGTH = 64

function encodeBuffer(value: Buffer) {
  return value.toString('hex')
}

export async function hashPassword(password: string) {
  const salt = randomBytes(SALT_BYTES)
  const hash = scryptSync(password, salt, KEY_LENGTH)

  return `${encodeBuffer(salt)}:${encodeBuffer(hash)}`
}

export async function verifyPassword(password: string, storedHash: string) {
  const [saltHex, hashHex] = storedHash.split(':')

  if (!saltHex || !hashHex) {
    return false
  }

  const salt = Buffer.from(saltHex, 'hex')
  const expectedHash = Buffer.from(hashHex, 'hex')
  const actualHash = scryptSync(password, salt, KEY_LENGTH)

  return timingSafeEqual(expectedHash, actualHash)
}
