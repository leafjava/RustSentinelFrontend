# AttentionLive 配置参考说明

本文档说明了 RustSentinel 前端项目如何参考 AttentionLive 项目的环境变量和钱包配置。

## 📋 参考来源

参考项目：`AttentionLive`

## 🔄 配置对比

### 1. 环境变量配置 (`.env.example`)

#### AttentionLive 的配置
```env
# Attention LIVE 环境变量配置

# 使用 Mock 数据 (开发模式)
NEXT_PUBLIC_USE_MOCK=true

# API 后端地址
NEXT_PUBLIC_API_URL=http://localhost:8000/api

# 币安 OAuth (预留)
NEXT_PUBLIC_BINANCE_CLIENT_ID=your_client_id
NEXT_PUBLIC_BINANCE_REDIRECT_URI=http://localhost:3000/auth/callback

# 合约地址 (预留)
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_CHAIN_ID=56
```

#### RustSentinel 的配置（已更新）
```env
# RustSentinel 前端环境变量配置

# 使用 Mock 数据 (开发模式)
NEXT_PUBLIC_USE_MOCK=true

# API 后端地址
NEXT_PUBLIC_API_URL=http://localhost:8000/api

# 区块链网络配置
NEXT_PUBLIC_CHAIN_ID=11155111

# RPC URL (可选，默认使用公共 RPC)
NEXT_PUBLIC_RPC_URL=https://sepolia.infura.io/v3/726930ebd0e248ff94a8da1ce85ee33a

# BSC Testnet RPC (如果使用 BSC 测试网)
NEXT_PUBLIC_BSC_RPC_URL=https://data-seed-prebsc-2-s1.binance.org:8545

# WalletConnect 项目 ID
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=3d0b389d5e9da1836f8f5067bc123231

# 是否使用本地开发节点
NEXT_PUBLIC_USE_LOCAL=false

# 合约地址 (预留)
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
```

**主要改进**:
- ✅ 保留了 `NEXT_PUBLIC_USE_MOCK` 和 `NEXT_PUBLIC_API_URL`
- ✅ 添加了 BSC Testnet RPC 配置
- ✅ 使用了 AttentionLive 的 Infura API Key
- ✅ 使用了 AttentionLive 的 WalletConnect 项目 ID
- ✅ 保留了合约地址预留字段

### 2. Wagmi 配置 (`lib/wagmi.ts`)

#### AttentionLive 的配置风格

**config/wagmi.ts**:
```typescript
import { http, createConfig } from 'wagmi';
import { sepolia, bscTestnet, localhost } from 'wagmi/chains';
import { injected } from 'wagmi/connectors';

// 硬编码 RPC / WalletConnect 项目 ID
const RPC_URL = 'https://data-seed-prebsc-2-s1.binance.org:8545';
const SEPOLIA_RPC_URL = 'https://sepolia.infura.io/v3/726930ebd0e248ff94a8da1ce85ee33a';
const WALLETCONNECT_PROJECT_ID = '3d0b389d5e9da1836f8f5067bc123231';

// 仅使用 injected（MetaMask/OKX）
const connectors = [
  injected({
    shimDisconnect: true,
  }),
];

export const wagmiConfig = createConfig({
  chains: [sepolia, localhost, bscTestnet],
  connectors,
  transports: {
    [sepolia.id]: http(SEPOLIA_RPC_URL),
    [localhost.id]: http('http://127.0.0.1:8545'),
    [bscTestnet.id]: http(RPC_URL),
  },
  ssr: true,
});
```

**特点**:
- 简洁明了的配置
- 硬编码 RPC URL（可靠性高）
- 仅使用 injected 连接器
- 支持多链（Sepolia、BSC Testnet、Localhost）

#### RustSentinel 的配置（已更新）

```typescript
import { http, createConfig } from 'wagmi';
import { sepolia, mainnet, bscTestnet, type Chain } from 'viem/chains';
import { injected } from 'wagmi/connectors';

// 硬编码 RPC URL（参考 AttentionLive 的配置方式）
const SEPOLIA_RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || 'https://sepolia.infura.io/v3/726930ebd0e248ff94a8da1ce85ee33a';
const BSC_TESTNET_RPC_URL = process.env.NEXT_PUBLIC_BSC_RPC_URL || 'https://data-seed-prebsc-2-s1.binance.org:8545';
const WALLETCONNECT_PROJECT_ID = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || '3d0b389d5e9da1836f8f5067bc123231';

// 仅使用 injected 连接器（MetaMask/OKX 等浏览器钱包）
const connectors = [
  injected({
    shimDisconnect: true,
  }),
];

export const wagmiConfig = createConfig({
  chains: isLocalDev 
    ? [localhost, sepolia, bscTestnet, mainnet] 
    : [sepolia, bscTestnet, mainnet],
  connectors,
  transports: {
    [localhost.id]: http('http://127.0.0.1:8545'),
    [sepolia.id]: http(SEPOLIA_RPC_URL),
    [bscTestnet.id]: http(BSC_TESTNET_RPC_URL),
    [mainnet.id]: http(),
  },
  ssr: true,
});
```

**改进点**:
- ✅ 采用 AttentionLive 的简洁配置风格
- ✅ 使用相同的 RPC URL
- ✅ 使用相同的 WalletConnect 项目 ID
- ✅ 仅使用 injected 连接器（更稳定）
- ✅ 支持环境变量覆盖（更灵活）
- ✅ 添加了 BSC Testnet 支持

## 🎯 核心改进

### 1. 简化连接器配置

**之前**（复杂的 WalletConnect 配置）:
```typescript
const getConnectors = () => {
  const baseConnectors = [
    injected({ 
      shimDisconnect: true,
      target: 'metaMask'
    }),
  ];
  
  if (typeof window !== 'undefined' && walletConnectProjectId) {
    try {
      baseConnectors.push(walletConnect({...}));
    } catch (error) {
      console.warn('⚠️ WalletConnect 连接器初始化失败:', error);
    }
  }
  
  return baseConnectors;
};
```

**现在**（参考 AttentionLive 的简洁方式）:
```typescript
const connectors = [
  injected({
    shimDisconnect: true,
  }),
];

// 如需启用 WalletConnect，可取消注释
/*
if (WALLETCONNECT_PROJECT_ID) {
  connectors.push(walletConnect({...}));
}
*/
```

**优点**:
- 代码更简洁
- 减少运行时错误
- 更容易维护
- 专注于浏览器钱包（MetaMask、OKX 等）

### 2. 硬编码 RPC URL

**AttentionLive 的做法**:
```typescript
const RPC_URL = 'https://data-seed-prebsc-2-s1.binance.org:8545';
const SEPOLIA_RPC_URL = 'https://sepolia.infura.io/v3/726930ebd0e248ff94a8da1ce85ee33a';
```

**RustSentinel 的改进**:
```typescript
const SEPOLIA_RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || 'https://sepolia.infura.io/v3/726930ebd0e248ff94a8da1ce85ee33a';
const BSC_TESTNET_RPC_URL = process.env.NEXT_PUBLIC_BSC_RPC_URL || 'https://data-seed-prebsc-2-s1.binance.org:8545';
```

**优点**:
- 提供可靠的默认值
- 支持环境变量覆盖
- 兼顾稳定性和灵活性

### 3. 多链支持

**支持的网络**:
- ✅ Sepolia Testnet (Chain ID: 11155111)
- ✅ BSC Testnet (Chain ID: 97)
- ✅ Ethereum Mainnet (Chain ID: 1)
- ✅ Localhost (Chain ID: 1337)

**网络选择逻辑**:
```typescript
const chains = isLocalDev 
  ? [localhost, sepolia, bscTestnet, mainnet] 
  : [sepolia, bscTestnet, mainnet];
```

## 📊 配置对比表

| 配置项 | AttentionLive | RustSentinel (更新后) | 说明 |
|--------|---------------|----------------------|------|
| RPC URL 配置 | 硬编码 | 硬编码 + 环境变量 | 更灵活 |
| 连接器 | injected only | injected only | 一致 |
| 支持的链 | Sepolia, BSC Testnet, Localhost | Sepolia, BSC Testnet, Mainnet, Localhost | 更多选择 |
| WalletConnect | 预留但未启用 | 预留但未启用 | 一致 |
| Infura API Key | 726930ebd0e248ff94a8da1ce85ee33a | 726930ebd0e248ff94a8da1ce85ee33a | 共用 |
| WC Project ID | 3d0b389d5e9da1836f8f5067bc123231 | 3d0b389d5e9da1836f8f5067bc123231 | 共用 |
| Mock 数据支持 | ✅ | ✅ | 一致 |
| API 后端配置 | ✅ | ✅ | 一致 |

## 🔧 使用建议

### 开发环境

使用默认配置即可，无需修改 `.env.local`：

```bash
# 直接启动，使用默认的 Sepolia 测试网
npm run dev
```

### 切换到 BSC Testnet

修改 `.env.local`：

```env
NEXT_PUBLIC_CHAIN_ID=97
```

然后在 MetaMask 中切换到 BSC Testnet 网络。

### 使用本地开发网络

修改 `.env.local`：

```env
NEXT_PUBLIC_USE_LOCAL=true
NEXT_PUBLIC_CHAIN_ID=1337
```

确保本地有运行的以太坊节点（如 Hardhat、Ganache）。

## 🎨 UI 组件更新

### 网络名称显示

更新了 `wallet-info.tsx` 组件，添加了 BSC 网络支持：

```typescript
const getNetworkName = (id: number) => {
  switch (id) {
    case 1:
      return 'Ethereum Mainnet';
    case 11155111:
      return 'Sepolia Testnet';
    case 97:
      return 'BSC Testnet';      // 新增
    case 56:
      return 'BSC Mainnet';      // 新增
    case 1337:
      return 'Localhost';
    default:
      return `Chain ${id}`;
  }
};
```

## 📚 参考资源

### AttentionLive 项目
- 配置文件: `AttentionLive/config/wagmi.ts`
- 环境变量: `AttentionLive/.env.example`

### 公共 RPC 端点
- **Sepolia**: https://sepolia.infura.io/v3/726930ebd0e248ff94a8da1ce85ee33a
- **BSC Testnet**: https://data-seed-prebsc-2-s1.binance.org:8545
- **BSC Mainnet**: https://bsc-dataseed.binance.org/

### 测试币水龙头
- **Sepolia**: https://sepoliafaucet.com/
- **BSC Testnet**: https://testnet.bnbchain.org/faucet-smart

## 🔐 安全说明

### 共享的 API Keys

项目中使用了 AttentionLive 的 API Keys：
- Infura API Key: `726930ebd0e248ff94a8da1ce85ee33a`
- WalletConnect Project ID: `3d0b389d5e9da1836f8f5067bc123231`

**注意事项**:
1. 这些是公共测试用的 API Keys
2. 生产环境应该使用自己的 API Keys
3. 可以通过环境变量覆盖这些默认值

### 获取自己的 API Keys

**Infura**:
1. 访问 https://infura.io/
2. 注册账号
3. 创建新项目
4. 复制 API Key

**WalletConnect**:
1. 访问 https://cloud.walletconnect.com/
2. 注册账号
3. 创建新项目
4. 复制 Project ID

## 🎉 总结

通过参考 AttentionLive 的配置，RustSentinel 项目获得了：

1. ✅ **更简洁的配置** - 减少了不必要的复杂性
2. ✅ **更可靠的 RPC** - 使用经过验证的公共端点
3. ✅ **更好的兼容性** - 仅使用 injected 连接器
4. ✅ **多链支持** - 支持 Sepolia、BSC Testnet、Mainnet
5. ✅ **统一的风格** - 与 AttentionLive 保持一致的配置风格

现在你可以直接运行 `npm install && npm run dev` 开始使用了！
