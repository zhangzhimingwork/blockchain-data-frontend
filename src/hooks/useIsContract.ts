import { usePublicClient } from 'wagmi'

export const useIsContract = (address: `0x${string}`) => {
  const client = usePublicClient()

  return async () => {
    try {
      const code = await client!.getCode({ address })
      return code !== '0x' // true => 合约, false => EOA
    } catch (err) {
      console.error('判断失败', err)
      return false
    }
  }
}
