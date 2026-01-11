# RustSentinel Frontend

基于 Next.js 15 和 HeroUI v2 的 RustSentinel 前端应用，集成了 Web3 钱包连接功能。

## ✨ 功能特性

- 🎨 基于 HeroUI v2 的现代化 UI
- 🔗 Web3 钱包连接（MetaMask、OKX 等）
- 🌐 多链支持（Sepolia、BSC Testnet、Mainnet）
- 💰 钱包余额查询
- 🎯 智能合约交互准备
- 🌙 深色/浅色主题切换

## 🚀 快速开始

### 方式一：使用安装脚本（推荐）

**Windows**:
```bash
setup-wallet.bat
```

**Linux/Mac**:
```bash
chmod +x setup-wallet.sh
./setup-wallet.sh
```

### 方式二：手动安装

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量（可选，已有默认配置）
copy .env.example .env.local

# 3. 启动开发服务器
npm run dev
```

访问 http://localhost:3000 开始使用！

## 📚 文档

- **[快速开始指南](./WALLET_SETUP_README.md)** - 最快上手
- **[完整使用指南](./WALLET_CONNECTION_GUIDE.md)** - 详细配置和使用
- **[配置完成说明](./钱包连接配置完成.md)** - 配置清单和总结
- **[X402 参考说明](./WALLET_IMPLEMENTATION_NOTES.md)** - X402SmartBundler 实现参考
- **[AttentionLive 参考](./ATTENTIONLIVE_CONFIG_REFERENCE.md)** - AttentionLive 配置参考

## 🛠 技术栈

- [Next.js 15](https://nextjs.org/docs/getting-started)
- [HeroUI v2](https://heroui.com/)
- [Wagmi v2](https://wagmi.sh/) - Web3 React Hooks
- [Viem v2](https://viem.sh/) - 以太坊交互库
- [TanStack Query v5](https://tanstack.com/query) - 数据管理
- [Tailwind CSS](https://tailwindcss.com/)
- [TypeScript](https://www.typescriptlang.org/)
- [Framer Motion](https://www.framer.com/motion/)

## 🌐 支持的网络

| 网络 | Chain ID | 说明 |
|------|----------|------|
| Sepolia Testnet | 11155111 | 默认测试网 |
| BSC Testnet | 97 | 币安测试网 |
| Ethereum Mainnet | 1 | 以太坊主网 |
| Localhost | 1337 | 本地开发 |

## 🔧 环境变量

项目已配置默认值，可直接使用。如需自定义，创建 `.env.local`：

```env
# 区块链网络配置
NEXT_PUBLIC_CHAIN_ID=11155111

# RPC URL（可选）
NEXT_PUBLIC_RPC_URL=https://sepolia.infura.io/v3/...

# BSC Testnet RPC（可选）
NEXT_PUBLIC_BSC_RPC_URL=https://data-seed-prebsc-2-s1.binance.org:8545

# WalletConnect 项目 ID（可选）
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=...

# API 后端地址
NEXT_PUBLIC_API_URL=http://localhost:8000/api

# 使用 Mock 数据
NEXT_PUBLIC_USE_MOCK=true
```

## 📱 使用示例

### 连接钱包

钱包连接按钮已集成到导航栏，点击即可连接。

### 在组件中使用

```tsx
'use client';
import { useAccount, useBalance } from 'wagmi';

export default function MyComponent() {
  const { address, isConnected } = useAccount();
  const { data: balance } = useBalance({ address });
  
  if (!isConnected) {
    return <div>请连接钱包</div>;
  }
  
  return (
    <div>
      <p>地址: {address}</p>
      <p>余额: {balance?.formatted} {balance?.symbol}</p>
    </div>
  );
}
```

### 显示钱包信息

```tsx
import WalletInfo from '@/components/wallet-info';

export default function Page() {
  return <WalletInfo />;
}
```

## 🎯 项目结构

```
RustSentinelFrontend/
├── app/                    # Next.js 应用目录
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 首页
│   └── providers.tsx      # Provider 配置
├── components/            # React 组件
│   ├── connect-wallet.tsx # 钱包连接组件
│   ├── wallet-info.tsx    # 钱包信息组件
│   └── navbar.tsx         # 导航栏
├── lib/                   # 工具库
│   └── wagmi.ts          # Wagmi 配置
├── types/                 # TypeScript 类型
│   └── window.d.ts       # Window 类型声明
├── .env.example          # 环境变量示例
└── 文档/                  # 项目文档
```

## 🐛 故障排除

### 未检测到钱包
- 安装 [MetaMask](https://metamask.io/download/)
- 刷新页面
- 确保 MetaMask 已解锁

### 网络不匹配
- 在 MetaMask 中切换到正确的网络
- 或修改 `.env.local` 中的 `NEXT_PUBLIC_CHAIN_ID`

### 余额显示为 0
- 使用水龙头获取测试币：
  - [Sepolia Faucet](https://sepoliafaucet.com/)
  - [BSC Testnet Faucet](https://testnet.bnbchain.org/faucet-smart)

## 📄 License

Licensed under the [MIT license](./LICENSE).

## 🙏 致谢

- **X402SmartBundler** - 钱包连接实现参考
- **AttentionLive** - 环境变量和配置参考
- **HeroUI** - UI 组件库
