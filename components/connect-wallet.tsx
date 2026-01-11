'use client';
import { Button } from '@heroui/button';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { useEffect } from 'react';

export default function ConnectWallet() {
  const { address, isConnected } = useAccount();
  const { connect, connectors, status, error } = useConnect();
  const { disconnect } = useDisconnect();

  // 调试信息
  console.log('🔍 ConnectWallet 组件状态:', {
    isConnected,
    connectorsCount: connectors?.length || 0,
    connectors: connectors?.map(c => ({ id: c.id, type: c.type, name: c.name })),
    status,
    hasError: !!error
  });

  // 监听连接状态变化
  useEffect(() => {
    if (status === 'success') {
      console.log('✅ 连接成功！');
    } else if (status === 'error') {
      console.log('❌ 连接失败:', error);
    }
  }, [status, error]);

  const handleConnect = async () => {
    console.log('🔗 开始钱包连接');
    console.log('📋 可用的连接器:', connectors);
    
    // 检查是否有 window.ethereum
    if (typeof window !== 'undefined' && !window.ethereum) {
      console.error('❌ 未检测到 Web3 钱包');
      alert('未检测到 MetaMask 或其他 Web3 钱包\n\n请先安装 MetaMask 浏览器扩展：\nhttps://metamask.io/download/');
      return;
    }
    
    // 尝试多种方式查找 injected connector
    const injectedConnector = connectors.find(
      connector => connector.type === 'injected' || connector.id === 'injected'
    );
    
    try {
      if (injectedConnector) {
        console.log('✓ 找到 injected connector:', injectedConnector);
        await connect({ connector: injectedConnector });
      } else if (connectors.length > 0) {
        // 如果找不到 injected，使用第一个可用的连接器
        console.log('✓ 使用第一个可用连接器:', connectors[0]);
        await connect({ connector: connectors[0] });
      } else {
        console.error('❌ 没有找到任何连接器');
        alert('没有找到可用的钱包连接器');
      }
    } catch (err: any) {
      console.error('❌ 连接过程出错:', err);
      // 不显示技术错误给用户，因为 wagmi 会处理
    }
  };

  if (error) {
    console.error('Connection error:', error);
  }

  const isLoading = status === 'pending';

  if (!isConnected) {
    return (
      <div className="flex flex-col items-end gap-2">
        <Button 
          onClick={handleConnect} 
          disabled={isLoading}
          color="primary"
          variant="shadow"
          isLoading={isLoading}
        >
          {isLoading ? '连接中…' : '连接钱包'}
        </Button>
        {error && (
          <div className="flex items-center gap-2 text-xs text-danger bg-danger-50 px-3 py-2 rounded-lg">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            连接失败: {error.message}
          </div>
        )}
      </div>
    );
  }
  
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 px-4 py-2 bg-success-50 border border-success-200 rounded-lg">
        <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
        <span className="text-sm font-medium text-success-700">
          {address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '已连接'}
        </span>
      </div>
      <Button 
        onClick={() => disconnect()}
        color="danger"
        variant="flat"
        size="sm"
      >
        断开
      </Button>
    </div>
  );
}
