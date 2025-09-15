'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useAccount, useSendTransaction, useWaitForTransactionReceipt } from 'wagmi'
import { ethers } from 'ethers'

interface TransferRecord {
  id: string
  hash: string
  to: string
  amount: string
  timestamp: number
  status: 'pending' | 'success' | 'failed'
}

interface TransferDetail {
  hash: string
  to: string
  amount: string
  timestamp: number
  status: 'pending' | 'success' | 'failed'
  gasUsed?: string
  gasPrice?: string
  blockNumber?: number
}

export default function TransferTab() {
  const { address } = useAccount()
  const [toAddress, setToAddress] = useState('')
  const [amount, setAmount] = useState('')

  const [transferHistory, setTransferHistory] = useState<TransferRecord[]>([])
  const [selectedTransfer, setSelectedTransfer] = useState<TransferDetail | null>(null)
  const [showDetail, setShowDetail] = useState(false)
  const processedHashes = useRef<Set<string>>(new Set())

  const { data: hash, sendTransaction, isPending } = useSendTransaction()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  const [isClient, setIsClient] = useState(false)
  useEffect(() => setIsClient(true), [])

  const saveTransferHistory = useCallback(
    (history: TransferRecord[]) => {
      try {
        localStorage.setItem(`transfer_history_${address}`, JSON.stringify(history))
      } catch (error) {
        console.error('保存转账历史失败:', error)
      }
    },
    [address]
  )

  const loadTransferHistory = useCallback(() => {
    try {
      const stored = localStorage.getItem(`transfer_history_${address}`)
      if (stored) {
        const history = JSON.parse(stored)
        setTransferHistory(history)
        history.forEach((r: TransferRecord) => processedHashes.current.add(r.hash))
      }
    } catch (error) {
      console.error('加载转账历史失败:', error)
    }
  }, [address])

  useEffect(() => {
    if (address) {
      loadTransferHistory()
    } else {
      setTransferHistory([])
      processedHashes.current.clear()
    }
  }, [address, loadTransferHistory])

  useEffect(() => {
    if (isSuccess && hash && !processedHashes.current.has(hash)) {
      const uniqueId = `${hash}_${Date.now()}`
      const newRecord: TransferRecord = {
        id: uniqueId,
        hash,
        to: toAddress,
        amount: amount || '0',
        timestamp: Date.now(),
        status: 'success'
      }

      processedHashes.current.add(hash)

      setTransferHistory((prev) => {
        if (prev.some((r) => r.hash === hash)) return prev
        const updated = [newRecord, ...prev]
        saveTransferHistory(updated)
        return updated
      })

      setToAddress('')
      setAmount('')
    }
  }, [isSuccess, hash, toAddress, amount, saveTransferHistory])

  const viewTransferDetail = (record: TransferRecord) => {
    const detail: TransferDetail = {
      hash: record.hash,
      to: record.to,
      amount: record.amount,
      timestamp: record.timestamp,
      status: record.status,
      gasUsed: '21000',
      gasPrice: '20',
      blockNumber: 18000000
    }
    setSelectedTransfer(detail)
    setShowDetail(true)
  }

  const clearHistory = () => {
    if (confirm('确定要清除所有转账历史吗？')) {
      setTransferHistory([])
      processedHashes.current.clear()
      localStorage.removeItem(`transfer_history_${address}`)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!address) {
      alert('请先连接钱包')
      return
    }

    try {
      await sendTransaction({
        to: toAddress as `0x${string}`,
        value: ethers.parseEther(amount || '0')
      })
    } catch (error) {
      console.error('转账失败:', error)
      alert('转账失败: ' + error)
    }
  }

  const formatTime = (t: number) => new Date(t).toLocaleString()
  const formatAddress = (a: string) => `${a.slice(0, 6)}...${a.slice(-4)}`

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 p-6">
      {/* 上半部分：钱包转账 */}
      <div className="w-full bg-white rounded-lg shadow-md border border-gray-200">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">钱包转账</h2>

          {isClient && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">接收地址</label>
                  <input
                    type="text"
                    value={toAddress}
                    onChange={(e) => setToAddress(e.target.value)}
                    placeholder="0x..."
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    转账金额 (ETH)
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.001"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isPending || isConfirming || !address}
                className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-lg hover:shadow-xl"
              >
                {isPending ? '发送中...' : isConfirming ? '确认中...' : '发送交易'}
              </button>
            </form>
          )}

          {hash && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-700">
                交易已发送:
                <a
                  href={`https://etherscan.io/tx/${hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline ml-1 hover:text-green-800"
                >
                  {hash.slice(0, 10)}...
                </a>
              </p>
              {isSuccess && <p className="text-sm text-green-700 mt-1">✅ 交易已确认</p>}
            </div>
          )}

          {/* 使用说明 */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">使用说明</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• 输入接收地址和转账金额即可发送ETH</li>
              <li>• 请确保接收地址正确，交易一旦发送无法撤销</li>
              <li>• 建议先小额测试，确认无误后再进行大额转账</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 下半部分：转账历史 */}
      {isClient && (
        <div className="w-full bg-white rounded-lg shadow-md border border-gray-200">
          <div className="p-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
              <h2 className="text-2xl font-bold text-gray-800">转账历史</h2>
              <button
                onClick={clearHistory}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors self-start sm:self-auto"
              >
                清除历史
              </button>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg overflow-hidden">
              {transferHistory.length > 0 ? (
                <div className="max-h-96 overflow-y-auto">
                  <div className="divide-y divide-gray-200">
                    {transferHistory.map((r) => (
                      <div
                        key={r.id}
                        onClick={() => viewTransferDetail(r)}
                        className="p-4 hover:bg-white cursor-pointer transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium text-gray-900">
                              接收地址: {formatAddress(r.to)}
                            </span>
                          </div>
                          <span
                            className={`inline-block px-2 py-1 text-xs rounded-full self-start ${
                              r.status === 'success'
                                ? 'bg-green-100 text-green-800'
                                : r.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {r.status === 'success'
                              ? '成功'
                              : r.status === 'pending'
                              ? '处理中'
                              : '失败'}
                          </span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 text-sm text-gray-600">
                          <span className="font-medium">{r.amount} ETH</span>
                          <span>{formatTime(r.timestamp)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center text-gray-500">
                  <svg
                    className="w-16 h-16 mx-auto mb-4 text-gray-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                  <p className="text-lg">暂无转账记录</p>
                  <p className="text-sm mt-1">完成转账后记录将在这里显示</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 转账详情模态框 */}
      {showDetail && selectedTransfer && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setShowDetail(false)}
          />
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center p-6 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900">转账详情</h3>
                <button
                  onClick={() => setShowDetail(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-1"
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

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">交易哈希</label>
                  <div className="p-3 bg-gray-50 rounded-lg border text-sm font-mono break-all text-gray-800">
                    {selectedTransfer.hash}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">接收地址</label>
                    <div className="p-3 bg-gray-50 rounded-lg border text-sm font-mono break-all text-gray-800">
                      {selectedTransfer.to}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">金额</label>
                    <div className="p-3 bg-gray-50 rounded-lg border text-sm font-semibold text-gray-800">
                      {selectedTransfer.amount} ETH
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">交易时间</label>
                    <div className="p-3 bg-gray-50 rounded-lg border text-sm text-gray-800">
                      {formatTime(selectedTransfer.timestamp)}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">交易状态</label>
                    <div className="p-3 bg-gray-50 rounded-lg border text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          selectedTransfer.status === 'success'
                            ? 'bg-green-100 text-green-800'
                            : selectedTransfer.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {selectedTransfer.status === 'success'
                          ? '成功'
                          : selectedTransfer.status === 'pending'
                          ? '处理中'
                          : '失败'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Gas 使用量
                    </label>
                    <div className="p-3 bg-gray-50 rounded-lg border text-sm text-gray-800">
                      {selectedTransfer.gasUsed}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">区块号</label>
                    <div className="p-3 bg-gray-50 rounded-lg border text-sm text-gray-800">
                      {selectedTransfer.blockNumber}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <a
                    href={`https://etherscan.io/tx/${selectedTransfer.hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <svg
                      className="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                    在 Etherscan 查看
                  </a>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
