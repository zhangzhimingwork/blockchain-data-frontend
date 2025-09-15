import './globals.css'
import { Providers } from './Providers'

export const metadata = {
  title: '数据上链应用',
  description: 'Next.js + Wagmi + Ethers 数据上链演示'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
