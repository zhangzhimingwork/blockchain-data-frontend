'use client'

import { useState, useEffect } from 'react'
import { getAddress } from 'viem'
import { useAccount, useWriteContract, useReadContract, useWaitForTransactionReceipt } from 'wagmi'
import { queryGraphData } from '@/utils/graphQuery'
import { abi as STORAGE_ABI } from '../abi'

// 示例合约地址 (需要替换为实际部署的合约)
const CONTRACT_ADDRESS = getAddress(process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '') // 替换为实际合约地址

interface StoredData {
  id: string
  user: string
  oldValue: bigint
  newValue: bigint
  timestamp: string
}

export default function ContractTab() {
  const { address } = useAccount()
  const [inputData, setInputData] = useState('')
  const [graphData, setGraphData] = useState<StoredData[]>([])

  // 写入合约
  const {
    data: hash,
    writeContract,
    isPending: isWritePending,
    error: writeError
  } = useWriteContract()

  // 等待交易确认
  const {
    isLoading: isConfirming,
    isSuccess,
    error: confirmError
  } = useWaitForTransactionReceipt({
    hash
  })

  // 读取合约数据
  const {
    data: storedData,
    refetch: refetchStoredData,
    error: readError
  } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: STORAGE_ABI,
    functionName: 'getValue',
    query: {
      enabled: !!address // 只有连接钱包时才启用
    }
  })

  console.log(`haha:${storedData}`)

  // 从 The Graph 查询数据
  useEffect(() => {
    loadGraphData()
  }, [])

  // 监听交易成功，重新加载数据
  useEffect(() => {
    if (isSuccess) {
      setInputData('')
      loadGraphData()
      refetchStoredData()
      alert('数据已成功存储到链上!')
    }
  }, [isSuccess, refetchStoredData])

  // 处理错误
  useEffect(() => {
    if (writeError) {
      console.error('写入错误:', writeError)
      alert('存储失败: ' + writeError.message)
    }
    if (confirmError) {
      console.error('确认错误:', confirmError)
      alert('交易确认失败: ' + confirmError.message)
    }
  }, [writeError, confirmError])

  const loadGraphData = async () => {
    try {
      const data = await queryGraphData()
      setGraphData(data)
    } catch (error) {
      console.error('查询 Graph 数据失败:', error)
    }
  }

  // 存储数据到合约
  const handleStore = async () => {
    if (!inputData.trim()) {
      alert('请输入要存储的数据')
      return
    }

    try {
      await writeContract({
        address: CONTRACT_ADDRESS,
        abi: STORAGE_ABI,
        functionName: 'setValue',
        args: [BigInt(inputData.trim())]
      })
    } catch (error) {
      console.error('存储数据失败:', error)
    }
  }

  // 从合约读取数据
  const handleRetrieve = async () => {
    if (!address) {
      alert('请先连接钱包')
      return
    }

    try {
      await refetchStoredData()
    } catch (error) {
      console.error('读取数据失败:', error)
      alert('读取失败: ' + error)
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">智能合约操作</h2>

      {/* 存储数据部分 */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="font-medium mb-3">存储数据到链上</h3>
        <div className="space-y-3">
          <textarea
            value={inputData}
            onChange={(e) => setInputData(e.target.value)}
            placeholder="输入要存储的数据..."
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={4}
          />
          <div className="flex gap-3">
            <button
              onClick={handleStore}
              disabled={isWritePending || isConfirming || !address || !inputData.trim()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isWritePending ? '签名中...' : isConfirming ? '确认中...' : '存储数据'}
            </button>
            <button
              onClick={handleRetrieve}
              disabled={!address}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              读取数据
            </button>
          </div>
        </div>

        {/* 交易状态显示 */}
        {hash && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700">
              交易哈希:
              <a
                href={`https://etherscan.io/tx/${hash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline ml-1"
              >
                {hash.slice(0, 10)}...
              </a>
            </p>
            {isSuccess && <p className="text-sm text-green-700 mt-1">✅ 数据已成功存储到链上!</p>}
          </div>
        )}

        {/* 显示读取的数据 */}
        {storedData !== undefined && storedData && (
          <div className="mt-4 p-3 bg-white border border-gray-200 rounded-lg">
            <h4 className="font-medium mb-2">当前存储的数据:</h4>
            <p className="text-gray-700 break-words">{storedData}</p>
          </div>
        )}

        {/* 显示读取错误 */}
        {readError && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">读取失败: {readError.message}</p>
            <p className="text-xs text-red-600 mt-1">请确认合约地址是否正确，或者合约是否已部署</p>
          </div>
        )}
      </div>

      {/* The Graph 数据展示 */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-medium">链上历史数据 (The Graph)</h3>
          <button
            onClick={loadGraphData}
            className="px-3 py-1 text-sm bg-purple-600 text-white rounded hover:bg-purple-700"
          >
            刷新
          </button>
        </div>

        {graphData.length > 0 ? (
          <div className="space-y-3">
            {graphData.map((item) => (
              <div key={item.id} className="bg-white p-3 border border-gray-200 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm text-gray-600">
                    {item.id.slice(0, 6)}...{item.user.slice(-4)}
                  </span>
                  <span className="text-sm text-gray-600">
                    {item.user.slice(0, 6)}...{item.user.slice(-4)}
                  </span>
                  <span className="text-sm text-gray-600">{item.oldValue}</span>
                  <span className="text-sm text-gray-600">{item.newValue}</span>
                  <span className="text-sm text-gray-500">
                    {new Date(parseInt(item.timestamp) * 1000).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>暂无数据</p>
            <p className="text-sm mt-1">请先配置 The Graph 查询</p>
          </div>
        )}
      </div>

      {/* 未连接钱包提示 */}
      {!address && (
        <div className="text-center py-8 text-gray-500 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p>请先连接钱包以使用合约功能</p>
        </div>
      )}

      {/* 合约地址提示 */}
      <div className="text-center py-4 text-sm text-gray-500 bg-gray-100 rounded-lg">
        <p>当前合约地址: {CONTRACT_ADDRESS}</p>
        <p className="mt-1">请在 .env 中更新为实际部署的合约地址</p>
      </div>
    </div>
  )
}
