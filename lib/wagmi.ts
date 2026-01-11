'use client';
import { http, createConfig } from 'wagmi';
import { sepolia, mainnet, bscTestnet, type Chain } from 'viem/chains';
import { injected, walletConnect } from 'wagmi/connectors';
import { defineChain } from 'viem';

// 硬编码 RPC URL（参考 AttentionLive 的配置方式）
const SEPOLIA_RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || 'https://sepolia.infura.io/v3/726930ebd0e248ff94a8da1ce85ee33a';
const BSC_TESTNET_RPC_URL = process.env.NEXT_PUBLIC_BSC_RPC_URL || 'https://data-seed-prebsc-2-s1.binance.org:8545';
const WALLETCONNECT_PROJECT_ID = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || '3d0b389d5e9da1836f8f5067bc123231';

// 本地开发链配置
const localhost = defineChain({
  id: 1337,
  name: 'Localhost',
  network: 'localhost',
  nativeCurrency: {
    decimals: 18,
    name: 'Ether',
    symbol: 'ETH',
  },
  rpcUrls: {
    default: {
      http: ['http://127.0.0.1:8545'],
    },
    public: {
      http: ['http://127.0.0.1:8545'],
    },
  },
  blockExplorers: {
    default: { name: 'Local', url: 'http://localhost:8545' },
  },
});

// 只有明确设置了 NEXT_PUBLIC_USE_LOCAL=true 才使用本地节点
const isLocalDev = process.env.NEXT_PUBLIC_USE_LOCAL === 'true';

// 定义链配置 - 支持 Sepolia、BSC Testnet、Mainnet、Localhost
const chains: readonly [Chain, ...Chain[]] = isLocalDev 
  ? [localhost, sepolia, bscTestnet, mainnet] 
  : [sepolia, bscTestnet, mainnet];

// 仅使用 injected 连接器（MetaMask/OKX 等浏览器钱包）
// 参考 AttentionLive 的简洁配置方式
const connectors = [
  injected({
    shimDisconnect: true,
  }),
];

// 如需启用 WalletConnect，可取消下面的注释
/*
if (WALLETCONNECT_PROJECT_ID && WALLETCONNECT_PROJECT_ID !== 'your_walletconnect_project_id_here') {
  connectors.push(
    walletConnect({
      projectId: WALLETCONNECT_PROJECT_ID,
      showQrModal: true,
    })
  );
}
*/

export const wagmiConfig = createConfig({
  chains,
  connectors,
  transports: {
    [localhost.id]: http('http://127.0.0.1:8545'),
    [sepolia.id]: http(SEPOLIA_RPC_URL),
    [bscTestnet.id]: http(BSC_TESTNET_RPC_URL),
    [mainnet.id]: http(),
  },
  ssr: true,
});

// 调试信息
console.log('🔧 Wagmi 配置:');
console.log('  - 使用本地节点:', isLocalDev);
console.log('  - 可用链:', chains.map(c => `${c.name} (${c.id})`).join(', '));
console.log('  - Sepolia RPC:', SEPOLIA_RPC_URL);
console.log('  - BSC Testnet RPC:', BSC_TESTNET_RPC_URL);
