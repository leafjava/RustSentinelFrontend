'use client';
import { useState } from 'react';
import { Button } from '@heroui/button';
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { AUDIT_CONTRACT_ADDRESS, AUDIT_CONTRACT_ABI } from '@/lib/contracts/audit-contract';

export default function StartAuditButton() {
  const { address, isConnected } = useAccount();
  const [codeHash, setCodeHash] = useState('');
  
  // 读取审计费用
  const { data: auditFee } = useReadContract({
    address: AUDIT_CONTRACT_ADDRESS,
    abi: AUDIT_CONTRACT_ABI,
    functionName: 'auditFee',
  });

  // 写入合约
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  
  // 等待交易确认
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const handleStartAudit = async () => {
    if (!isConnected) {
      alert('请先连接钱包');
      return;
    }

    if (!auditFee) {
      alert('无法获取审计费用');
      return;
    }

    // 生成代码哈希（示例：使用时间戳）
    const hash = `0x${Date.now().toString(16)}`;
    setCodeHash(hash);

    try {
      writeContract({
        address: AUDIT_CONTRACT_ADDRESS,
        abi: AUDIT_CONTRACT_ABI,
        functionName: 'startAudit',
        args: [hash],
        value: auditFee,
      });
    } catch (err) {
      console.error('开始审计失败:', err);
    }
  };

  if (!isConnected) {
    return (
      <div className="text-center p-4 bg-warning-50 rounded-lg">
        <p className="text-warning-700">请先连接钱包以开始审计</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <span className="text-sm text-default-500">审计费用</span>
          <span className="text-sm font-semibold">
            {auditFee ? formatEther(auditFee) : '...'} ETH
          </span>
        </div>
        
        {codeHash && (
          <div className="flex flex-col gap-1">
            <span className="text-xs text-default-500">代码哈希</span>
            <code className="text-xs bg-default-100 p-2 rounded break-all">
              {codeHash}
            </code>
          </div>
        )}
      </div>

      <Button
        onClick={handleStartAudit}
        color="primary"
        size="lg"
        isLoading={isPending || isConfirming}
        disabled={!auditFee}
        className="w-full"
      >
        {isPending && '等待确认...'}
        {isConfirming && '交易确认中...'}
        {!isPending && !isConfirming && '开始审计'}
      </Button>

      {error && (
        <div className="text-xs text-danger bg-danger-50 p-3 rounded-lg">
          <p className="font-semibold">错误:</p>
          <p>{error.message}</p>
        </div>
      )}

      {isSuccess && (
        <div className="text-xs text-success bg-success-50 p-3 rounded-lg">
          <p className="font-semibold">✅ 审计已开始！</p>
          <p>交易哈希: {hash?.slice(0, 10)}...{hash?.slice(-8)}</p>
          <a
            href={`https://sepolia.etherscan.io/tx/${hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            在 Etherscan 查看
          </a>
        </div>
      )}
    </div>
  );
}
