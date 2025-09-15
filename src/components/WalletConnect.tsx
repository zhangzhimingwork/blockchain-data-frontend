'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import {
  useAccount,
  useConnect,
  useDisconnect,
  useChainId,
  useEnsName,
  useEnsAvatar,
  useBalance
} from 'wagmi'
import { mainnet } from 'wagmi/chains'
import { formatEther } from 'viem'
import Jazzicon from 'react-jazzicon'

export default function WalletConnect() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  // 组件挂载后再渲染动态内容，避免水合不一致
  useEffect(() => {
    setMounted(true)
  }, [])

  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const { data: ensName } = useEnsName({
    address,
    chainId: mainnet.id
  })
  const { data: ensAvatar } = useEnsAvatar({
    name: ensName ?? undefined
  })

  console.log(`ensAvatar:${ensAvatar}`)

  const { data: balance } = useBalance({ address })
  const { connect, connectors, isPending } = useConnect()
  const { disconnect } = useDisconnect()

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  const getChainName = (id: number) => {
    switch (id) {
      case 1:
        return 'Ethereum'
      case 11155111:
        return 'Sepolia'
      case 137:
        return 'Polygon'
      case 42161:
        return 'Arbitrum'
      default:
        return `Chain ${id}`
    }
  }

  const getChainColor = (id: number) => {
    switch (id) {
      case 1:
        return 'bg-blue-500'
      case 11155111:
        return 'bg-purple-500'
      case 137:
        return 'bg-purple-600'
      case 42161:
        return 'bg-blue-600'
      default:
        return 'bg-gray-500'
    }
  }

  const getConnectorIcon = (connectorId: string) => {
    switch (connectorId) {
      case 'metaMask':
        return (
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
          </div>
        )
      case 'injected':
        return (
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
        )
      default:
        return (
          <div className="w-8 h-8 bg-gray-500 rounded-lg flex items-center justify-center">
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
        )
    }
  }

  // 如果组件还未挂载，避免渲染任何依赖客户端的内容
  if (!mounted) return null

  // 连接钱包模态框
  if (isModalOpen && !isConnected) {
    return (
      <>
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsModalOpen(false)}
        />
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-xl font-semibold text-gray-900">连接钱包</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-3">
              {connectors.map((connector) => (
                <button
                  key={connector.id}
                  onClick={() => {
                    connect({ connector })
                    setIsModalOpen(false)
                  }}
                  disabled={isPending}
                  className="w-full flex items-center justify-between p-4 border-2 border-gray-100 hover:border-blue-200 hover:bg-blue-50 rounded-xl transition-all duration-200 group disabled:opacity-50"
                >
                  <div className="flex items-center space-x-3">
                    {getConnectorIcon(connector.id)}
                    <div className="text-left">
                      <div className="font-medium text-gray-900 group-hover:text-blue-600">
                        {connector.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {connector.id === 'metaMask' && '最受欢迎的钱包'}
                        {connector.id === 'injected' && '浏览器钱包'}
                      </div>
                    </div>
                  </div>
                  <svg
                    className="w-5 h-5 text-gray-400 group-hover:text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              ))}
            </div>
            <div className="px-6 pb-6">
              <p className="text-xs text-gray-500 text-center">
                连接钱包即表示您同意我们的服务条款和隐私政策
              </p>
            </div>
          </div>
        </div>
      </>
    )
  }

  // 未连接状态
  if (!isConnected) {
    return (
      <button
        onClick={() => setIsModalOpen(true)}
        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
      >
        连接钱包
      </button>
    )
  }

  // 已连接状态
  return (
    <div className="relative">
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex items-center space-x-3 bg-white border border-gray-200 hover:border-gray-300 rounded-xl px-4 py-3 transition-all duration-200 shadow-sm hover:shadow-md"
      >
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${getChainColor(chainId)}`} />
          <span className="text-sm font-medium text-gray-700">{getChainName(chainId)}</span>
        </div>
        <div className="w-px h-4 bg-gray-300" />
        <span className="text-sm font-medium text-gray-900">
          {ensAvatar ? (
            <Image src={ensAvatar} width={24} height={24} alt="ENS头像" className="rounded-full" />
          ) : (
            <Jazzicon diameter={24} seed={parseInt(address!.slice(2, 10), 16)} />
          )}
        </span>
        <span className="text-sm font-medium text-gray-900">
          {ensName || (address && formatAddress(address))}
        </span>
        <svg
          className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
            isDropdownOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isDropdownOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsDropdownOpen(false)} />
          <div className="absolute right-0 mt-2 w-72 bg-white border border-gray-200 rounded-xl shadow-xl z-20">
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                {ensAvatar ? (
                  <Image
                    src={ensAvatar}
                    width={60}
                    height={60}
                    alt="ENS头像"
                    className="rounded-full"
                  />
                ) : (
                  <Jazzicon diameter={60} seed={parseInt(address!.slice(2, 10), 16)} />
                )}
                <div>
                  <div className="font-medium text-gray-900">
                    {ensName || (address && formatAddress(address))}
                  </div>
                  <div className="text-sm text-gray-500 flex items-center">
                    <div className={`w-2 h-2 rounded-full ${getChainColor(chainId)} mr-1`} />
                    {getChainName(chainId)}
                  </div>
                </div>
              </div>

              {ensName && address && (
                <div className="mt-2 p-2 bg-gray-50 rounded-lg">
                  <div className="text-xs text-gray-500">地址</div>
                  <div className="text-sm font-mono text-gray-700">{formatAddress(address)}</div>
                </div>
              )}

              {balance && (
                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600">余额</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {parseFloat(formatEther(balance.value)).toFixed(4)} ETH
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 space-y-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(address || '')
                  setIsDropdownOpen(false)
                }}
                className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
                <span>复制地址</span>
              </button>

              <button
                onClick={() => {
                  window.open(`https://etherscan.io/address/${address}`, '_blank')
                  setIsDropdownOpen(false)
                }}
                className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
                <span>在 Etherscan 查看</span>
              </button>

              <div className="border-t border-gray-100 pt-2">
                <button
                  onClick={() => {
                    disconnect()
                    setIsDropdownOpen(false)
                  }}
                  className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  <span>断开连接</span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
