import { ethers } from 'ethers'

/**
 * 生成密钥的哈希（用于 AES 密钥）
 */
async function deriveKey(password: string): Promise<CryptoKey> {
  const encoder = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  )

  // 使用固定的盐值（实际应用中应该随机生成并存储）
  const salt = encoder.encode('onchain-demo-salt')

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

/**
 * 使用密钥加密数据
 */
async function encryptData(
  data: string,
  password: string
): Promise<{ encrypted: ArrayBuffer; iv: Uint8Array }> {
  const encoder = new TextEncoder()
  const key = await deriveKey(password)

  // 生成随机初始向量
  const iv = crypto.getRandomValues(new Uint8Array(12))

  const encrypted = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv
    },
    key,
    encoder.encode(data)
  )

  return { encrypted, iv }
}

/**
 * 使用密钥解密数据
 */
async function decryptData(
  encryptedBuffer: ArrayBuffer,
  iv: any,
  password: string
): Promise<string> {
  const key = await deriveKey(password)

  const decrypted = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: iv
    },
    key,
    encryptedBuffer
  )

  const decoder = new TextDecoder()
  return decoder.decode(decrypted)
}

/**
 * 加密数据并编码为16进制
 * @param data 要加密的明文数据
 * @param password 加密密钥
 * @returns 16进制编码的加密数据
 */
export async function encodeCustomData(data: string, password: string = ''): Promise<string> {
  if (!data) return '0x'

  if (!password) {
    // 如果没有密码，直接编码（向后兼容）
    return ethers.hexlify(ethers.toUtf8Bytes(data))
  }

  try {
    // 加密数据
    const { encrypted, iv } = await encryptData(data, password)

    // 将 IV 和加密数据合并
    const combined = new Uint8Array(iv.length + encrypted.byteLength)
    combined.set(iv, 0)
    combined.set(new Uint8Array(encrypted), iv.length)

    // 转换为16进制
    return ethers.hexlify(combined)
  } catch (error) {
    throw new Error('加密失败: ' + error)
  }
}

/**
 * 解码16进制并解密数据
 * @param hexData 16进制编码的加密数据
 * @param password 解密密钥
 * @returns 解密后的明文数据
 */
export async function decodeCustomData(hexData: string, password: string = ''): Promise<string> {
  if (!hexData || hexData === '0x') return ''

  try {
    const bytes = ethers.getBytes(hexData)

    if (!password) {
      // 如果没有密码，直接解码（向后兼容）
      return ethers.toUtf8String(bytes)
    }

    // 分离 IV 和加密数据
    const iv = new Uint8Array(bytes.slice(0, 12)) // AES-GCM IV 长度为 12 字节
    const encryptedData = bytes.slice(12)

    // 将 encryptedData 转换为 ArrayBuffer
    const encryptedBuffer = new Uint8Array(encryptedData).buffer.slice(
      encryptedData.byteOffset || 0,
      (encryptedData.byteOffset || 0) + encryptedData.byteLength
    )

    // 解密数据
    return await decryptData(encryptedBuffer, iv, password)
  } catch (error) {
    throw new Error('解密失败，请检查密钥是否正确: ' + error)
  }
}

/**
 * 简单的数据编码（不加密，向后兼容）
 */
export function encodeSimpleData(data: string): string {
  if (!data) return '0x'
  return ethers.hexlify(ethers.toUtf8Bytes(data))
}

/**
 * 简单的数据解码（不解密，向后兼容）
 */
export function decodeSimpleData(hexData: string): string {
  if (!hexData || hexData === '0x') return ''

  try {
    return ethers.toUtf8String(hexData)
  } catch (error) {
    throw new Error('无效的16进制数据')
  }
}

/**
 * 编码结构化数据（支持加密）
 */
export async function encodeStructuredData(
  data: {
    text: string
    timestamp: number
    metadata?: any
  },
  password?: string
): Promise<string> {
  const jsonString = JSON.stringify(data)
  return await encodeCustomData(jsonString, password || '')
}

/**
 * 解码结构化数据（支持解密）
 */
export async function decodeStructuredData(
  hexData: string,
  password?: string
): Promise<{
  text: string
  timestamp: number
  metadata?: any
}> {
  const jsonString = await decodeCustomData(hexData, password || '')
  return JSON.parse(jsonString)
}

/**
 * 验证密钥是否正确（通过尝试解密已知数据）
 */
export async function validatePassword(encryptedHex: string, password: string): Promise<boolean> {
  try {
    await decodeCustomData(encryptedHex, password)
    return true
  } catch {
    return false
  }
}

/**
 * 生成随机密钥
 */
export function generateRandomKey(length: number = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}
