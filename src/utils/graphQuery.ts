import { request, gql } from 'graphql-request'

// The Graph 查询端点 - 需要替换为实际的子图端点
const GRAPH_ENDPOINT = process.env.NEXT_PUBLIC_GRAPH_ENDPOINT || ''
const headers = { Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUBGRAPH_API_KEY}` }

// GraphQL 查询语句
const GET_STORED_DATA = gql`
  {
    valueStoreds(first: 5) {
      id
      user
      oldValue
      newValue
      timestamp
      blockNumber
      transactionHash
    }
  }
`

/**
 * 从 The Graph 查询链上数据
 */
export async function queryGraphData(): Promise<any[]> {
  try {
    const data = (await request(GRAPH_ENDPOINT, GET_STORED_DATA, {}, headers)) as any
    return data.valueStoreds
  } catch (error) {
    console.error('查询 Graph 数据失败:', error)
    return []
  }
}
