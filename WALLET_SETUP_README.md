# 🔗 钱包连接功能配置完成

## ✅ 已完成的配置

### 1. 依赖包安装
已在 `package.json` 中添加以下依赖：
- `wagmi@2.12.7` - Web3 React Hooks
- `viem@2.9.20` - 以太坊交互库
- `@tanstack/react-query@5.51.11` - 状态管理

### 2. 核心文件创建

#### 📄 `lib/wagmi.ts`
- Wagmi 配置文件
- 支持 Sepolia、Mainnet、Localhost 网络
- 集成 MetaMask 和 WalletConnect 连接器

#### 📄 `components/connect-wallet.tsx`
- 钱包连接按钮组件
- 显示连接状态和钱包地址
- 错误处理和加载状态

#### 📄 `components/wallet-info.tsx`
- 钱包信息展示组件
- 显示网络、地址、余额等信息

#### 📄 `app/providers.tsx`
- 已集成 WagmiProvider 和 QueryClientProvider
- 与现有的 HeroUI 和 Theme Provider 兼容

#### 📄 `components/navbar.tsx`
- 已在导航栏中集成钱包连接按钮
- 替换了原有的 Sponsor 按钮

### 3. 环境变量配置

创建了 `.env.example` 文件，包含：
```env
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id_here
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_RPC_URL=https://rpc.sepolia.org
NEXT_PUBLIC_USE_LOCAL=false
```

## 🚀 快速开始

### 步骤 1: 安装依赖

```bash
cd coconut-RustSentinel/RustSentinelFrontend
npm install
```

### 步骤 2: 配置环境变量

```bash
# Windows
copy .env.example .env.local

# Linux/Mac
cp .env.example .env.local
```

编辑 `.env.local`，至少保持默认配置即可使用 MetaMask。

### 步骤 3: 启动开发服务器

```bash
npm run dev
```

### 步骤 4: 测试钱包连接

1. 打开浏览器访问 `http://localhost:3000`
2. 确保已安装 MetaMask 扩展
3. 点击导航栏右上角的"连接钱包"按钮
4. 在 MetaMask 中确认连接

## 📖 使用示例

### 在页面中使用钱包信息组件

编辑 `app/page.tsx`，添加钱包信息展示：

```tsx
import WalletInfo from '@/components/wallet-info';

export default function Home() {
  return (
    <section className="flex flex-col items-center justify-center gap-4 py-8 md:py-10">
      <h1 className="text-4xl font-bold">RustSentinel</h1>
      
      {/* 添加钱包信息组件 */}
      <WalletInfo />
      
      {/* 其他内容... */}
    </section>
  );
}
```

### 在组件中使用 Wagmi Hooks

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

## 🎯 功能特性

### ✨ 已实现的功能

- ✅ MetaMask 钱包连接
- ✅ WalletConnect 支持（需配置项目ID）
- ✅ 多网络支持（Sepolia、Mainnet、Localhost）
- ✅ 钱包地址显示
- ✅ 余额查询
- ✅ 网络信息显示
- ✅ 连接状态管理
- ✅ 错误处理
- ✅ 加载状态显示
- ✅ 断开连接功能

### 🔜 可扩展的功能

- 发送交易
- 智能合约交互
- 代币转账
- NFT 展示
- 交易历史
- 签名消息
- 多钱包切换

## 📚 文档

详细的使用指南请查看：
- `WALLET_CONNECTION_GUIDE.md` - 完整的配置和使用指南

## 🔧 配置选项

### 网络配置

在 `.env.local` 中修改：

```env
# 使用 Sepolia 测试网（推荐用于开发）
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_RPC_URL=https://rpc.sepolia.org

# 或使用以太坊主网
NEXT_PUBLIC_CHAIN_ID=1
NEXT_PUBLIC_RPC_URL=https://eth.llamarpc.com

# 或使用本地开发网络
NEXT_PUBLIC_USE_LOCAL=true
NEXT_PUBLIC_CHAIN_ID=1337
```

### WalletConnect 配置（可选）

1. 访问 https://cloud.walletconnect.com/
2. 创建免费项目
3. 复制项目 ID
4. 在 `.env.local` 中设置：

```env
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=你的项目ID
```

## 🐛 故障排除

### 问题 1: 未检测到钱包

**解决方案**:
- 安装 MetaMask: https://metamask.io/download/
- 刷新页面
- 检查浏览器控制台错误

### 问题 2: 连接失败

**解决方案**:
- 检查 MetaMask 是否已解锁
- 确认网络配置正确
- 查看浏览器控制台的详细错误信息

### 问题 3: 余额显示为 0

**解决方案**:
- 确认钱包中有测试币
- 检查网络是否正确
- Sepolia 测试币水龙头: https://sepoliafaucet.com/

## 🎨 自定义样式

钱包连接按钮使用 HeroUI 组件，可以在 `components/connect-wallet.tsx` 中自定义：

```tsx
<Button 
  color="primary"      // 颜色: primary, secondary, success, warning, danger
  variant="shadow"     // 变体: solid, bordered, light, flat, faded, shadow, ghost
  size="lg"           // 大小: sm, md, lg
  radius="full"       // 圆角: none, sm, md, lg, full
>
  连接钱包
</Button>
```

## 📞 技术支持

如有问题，请查看：
1. `WALLET_CONNECTION_GUIDE.md` - 详细指南
2. [Wagmi 文档](https://wagmi.sh/)
3. [HeroUI 文档](https://heroui.com/)

## 🎉 完成！

现在你的 RustSentinel 前端项目已经配置好钱包连接功能了！

运行 `npm install && npm run dev` 开始使用吧！
