# 钱包连接配置指南

本指南将帮助你在 RustSentinel 前端项目中配置和使用钱包连接功能。

## 📦 已安装的依赖

钱包连接功能需要以下依赖包（已添加到 package.json）：

- `wagmi@2.12.7` - Web3 React Hooks 库
- `viem@2.9.20` - 以太坊交互库
- `@tanstack/react-query@5.51.11` - 数据获取和状态管理

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 文件为 `.env.local`：

```bash
copy .env.example .env.local
```

编辑 `.env.local` 文件：

```env
# WalletConnect 项目 ID（可选，用于移动钱包连接）
# 访问 https://cloud.walletconnect.com/ 获取免费的项目 ID
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here

# 区块链网络配置
NEXT_PUBLIC_CHAIN_ID=11155111  # Sepolia 测试网
NEXT_PUBLIC_RPC_URL=https://rpc.sepolia.org

# 本地开发（可选）
NEXT_PUBLIC_USE_LOCAL=false
```

### 3. 获取 WalletConnect 项目 ID（可选）

1. 访问 [WalletConnect Cloud](https://cloud.walletconnect.com/)
2. 注册/登录账号
3. 创建新项目
4. 复制项目 ID 到 `.env.local`

> 注意：如果不配置 WalletConnect，仍然可以使用 MetaMask 等浏览器钱包扩展。

### 4. 启动开发服务器

```bash
npm run dev
```

## 📁 项目结构

```
RustSentinelFrontend/
├── lib/
│   └── wagmi.ts                    # Wagmi 配置文件
├── components/
│   ├── connect-wallet.tsx          # 钱包连接组件
│   └── navbar.tsx                  # 导航栏（已集成钱包按钮）
├── app/
│   └── providers.tsx               # Provider 配置（已集成 Wagmi）
├── .env.example                    # 环境变量示例
└── WALLET_CONNECTION_GUIDE.md      # 本指南
```

## 🔧 核心文件说明

### 1. `lib/wagmi.ts`

Wagmi 配置文件，包含：
- 支持的区块链网络（Sepolia、Mainnet、Localhost）
- 钱包连接器配置（MetaMask、WalletConnect）
- RPC 端点配置

### 2. `components/connect-wallet.tsx`

钱包连接组件，提供：
- 连接钱包按钮
- 钱包地址显示
- 断开连接功能
- 错误处理和加载状态

### 3. `app/providers.tsx`

全局 Provider 配置，集成了：
- WagmiProvider（钱包连接）
- QueryClientProvider（数据管理）
- HeroUIProvider（UI 组件）
- ThemeProvider（主题切换）

## 🎯 使用钱包连接功能

### 在组件中使用 Wagmi Hooks

```tsx
'use client';
import { useAccount, useBalance, useReadContract } from 'wagmi';

export default function MyComponent() {
  // 获取账户信息
  const { address, isConnected } = useAccount();
  
  // 获取余额
  const { data: balance } = useBalance({
    address: address,
  });
  
  // 读取合约
  const { data } = useReadContract({
    address: '0x...',
    abi: [...],
    functionName: 'balanceOf',
    args: [address],
  });
  
  if (!isConnected) {
    return <div>请先连接钱包</div>;
  }
  
  return (
    <div>
      <p>地址: {address}</p>
      <p>余额: {balance?.formatted} {balance?.symbol}</p>
    </div>
  );
}
```

### 发送交易

```tsx
'use client';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';

export default function SendTransaction() {
  const { writeContract, data: hash } = useWriteContract();
  
  const { isLoading, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });
  
  const handleSend = async () => {
    writeContract({
      address: '0x...',
      abi: [...],
      functionName: 'transfer',
      args: ['0x...', 1000000000000000000n], // 1 ETH
    });
  };
  
  return (
    <div>
      <button onClick={handleSend} disabled={isLoading}>
        {isLoading ? '发送中...' : '发送交易'}
      </button>
      {isSuccess && <p>交易成功！</p>}
    </div>
  );
}
```

## 🌐 支持的网络

### 默认配置

- **Sepolia 测试网** (Chain ID: 11155111) - 默认
- **以太坊主网** (Chain ID: 1)
- **本地开发网** (Chain ID: 1337) - 需要设置 `NEXT_PUBLIC_USE_LOCAL=true`

### 添加其他网络

编辑 `lib/wagmi.ts`，添加新的链配置：

```typescript
import { polygon } from 'viem/chains';

const chains: readonly [Chain, ...Chain[]] = [
  sepolia, 
  mainnet,
  polygon, // 添加 Polygon
];
```

## 🔍 调试

### 查看控制台日志

钱包连接组件会输出详细的调试信息：

```
🔧 Wagmi 配置:
  - 使用本地节点: false
  - Chain ID: 11155111
  - RPC URL: https://rpc.sepolia.org
  - 可用链: Sepolia (11155111), Mainnet (1)

🔍 ConnectWallet 组件状态:
  isConnected: false
  connectorsCount: 1
  connectors: [{ id: 'injected', type: 'injected', name: 'MetaMask' }]
```

### 常见问题

#### 1. 未检测到钱包

**问题**: 点击"连接钱包"后提示未检测到钱包

**解决方案**:
- 确保已安装 MetaMask 浏览器扩展
- 刷新页面
- 检查浏览器控制台是否有 `window.ethereum` 对象

#### 2. WalletConnect 不工作

**问题**: WalletConnect 连接失败

**解决方案**:
- 检查 `.env.local` 中的 `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` 是否正确
- 确保项目 ID 不是默认的 `your_walletconnect_project_id_here`
- 查看控制台是否有 WalletConnect 相关错误

#### 3. 网络切换问题

**问题**: 钱包连接后网络不正确

**解决方案**:
- 在 MetaMask 中手动切换到正确的网络
- 或使用 `useSwitchChain` hook 自动切换：

```tsx
import { useSwitchChain } from 'wagmi';

const { switchChain } = useSwitchChain();

// 切换到 Sepolia
switchChain({ chainId: 11155111 });
```

## 📚 参考资源

- [Wagmi 文档](https://wagmi.sh/)
- [Viem 文档](https://viem.sh/)
- [WalletConnect 文档](https://docs.walletconnect.com/)
- [MetaMask 文档](https://docs.metamask.io/)

## 🎨 自定义样式

钱包连接按钮使用 HeroUI 组件，可以通过修改 `components/connect-wallet.tsx` 来自定义样式：

```tsx
<Button 
  onClick={handleConnect}
  color="primary"      // 修改颜色
  variant="shadow"     // 修改变体
  size="lg"           // 修改大小
  radius="full"       // 修改圆角
>
  连接钱包
</Button>
```

## 🔐 安全建议

1. **不要在前端代码中硬编码私钥**
2. **使用环境变量管理敏感配置**
3. **在生产环境中使用自己的 RPC 端点**
4. **验证所有用户输入和交易参数**
5. **使用 HTTPS 和安全的 RPC 端点**

## 📝 下一步

现在你已经配置好了钱包连接功能，可以：

1. 在页面中添加钱包相关功能
2. 集成智能合约交互
3. 添加交易历史记录
4. 实现代币转账功能
5. 添加 NFT 展示功能

祝你开发顺利！🚀
