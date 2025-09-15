'use client'

import { useState } from 'react'
import WalletConnect from '@/components/WalletConnect'
import TransferTab from '@/components/TransferTab'
import ContractTab from '@/components/ContractTab'

export default function Home() {
  const [activeTab, setActiveTab] = useState<'transfer' | 'contract'>('transfer')

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">数据上链应用</h1>
          <WalletConnect />
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="border-b border-gray-200">
            <nav className="flex">
              <button
                onClick={() => setActiveTab('transfer')}
                className={`flex-1 px-6 py-3 text-sm font-medium ${
                  activeTab === 'transfer'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                转账方式
              </button>
              <button
                onClick={() => setActiveTab('contract')}
                className={`flex-1 px-6 py-3 text-sm font-medium ${
                  activeTab === 'contract'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                日志方式
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">{activeTab === 'transfer' ? <TransferTab /> : <ContractTab />}</div>
        </div>
      </div>
    </div>
  )
}
