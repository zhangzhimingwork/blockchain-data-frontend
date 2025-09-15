export const SUPPORTED_CHAINS = {
  MAINNET: 1,
  SEPOLIA: 11155111,
  POLYGON: 137
} as const

export const CHAIN_EXPLORERS = {
  [SUPPORTED_CHAINS.MAINNET]: 'https://etherscan.io',
  [SUPPORTED_CHAINS.SEPOLIA]: 'https://sepolia.etherscan.io',
  [SUPPORTED_CHAINS.POLYGON]: 'https://polygonscan.com'
} as const

export const DEFAULT_GAS_LIMIT = 21000n
export const DEFAULT_GAS_PRICE = 20000000000n // 20 gwei
