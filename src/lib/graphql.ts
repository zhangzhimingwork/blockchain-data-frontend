import { GraphQLClient } from 'graphql-request'

// The Graph endpoint - 替换为实际的GraphQL endpoint
const GRAPH_ENDPOINT = 'https://api.thegraph.com/subgraphs/name/your-subgraph'

export const graphqlClient = new GraphQLClient(GRAPH_ENDPOINT)

// 查询合约交互数据的GraphQL查询
export const GET_CONTRACT_INTERACTIONS = `
  query GetContractInteractions($first: Int!, $skip: Int!) {
    transactions(first: $first, skip: $skip, orderBy: blockNumber, orderDirection: desc) {
      id
      from
      to
      value
      gasUsed
      blockNumber
      timestamp
      input
    }
  }
`

export const GET_USER_TRANSACTIONS = `
  query GetUserTransactions($user: String!, $first: Int!) {
    transactions(where: { from: $user }, first: $first, orderBy: blockNumber, orderDirection: desc) {
      id
      to
      value
      blockNumber
      timestamp
      input
    }
  }
`
