'use client';
import { useAccount, useReadContract } from 'wagmi';
import { Card, CardBody, CardHeader } from '@heroui/card';
import { Chip } from '@heroui/chip';
import { Divider } from '@heroui/divider';
import { formatEther } from 'viem';
import { AUDIT_CONTRACT_ADDRESS, AUDIT_CONTRACT_ABI } from '@/lib/contracts/audit-contract';

export default function AuditHistory() {
  const { address, isConnected } = useAccount();

  // 获取用户的审计ID列表
  const { data: auditIds } = useReadContract({
    address: AUDIT_CONTRACT_ADDRESS,
    abi: AUDIT_CONTRACT_ABI,
    functionName: 'getUserAudits',
    args: address ? [address] : undefined,
  });

  // 获取审计数量
  const { data: auditCount } = useReadContract({
    address: AUDIT_CONTRACT_ADDRESS,
    abi: AUDIT_CONTRACT_ABI,
    functionName: 'getUserAuditCount',
    args: address ? [address] : undefined,
  });

  if (!isConnected) {
    return (
      <Card className="max-w-2xl">
        <CardBody>
          <p className="text-center text-default-500">
            请先连接钱包以查看审计历史
          </p>
        </CardBody>
      </Card>
    );
  }

  if (!auditIds || auditIds.length === 0) {
    return (
      <Card className="max-w-2xl">
        <CardHeader>
          <div className="flex flex-col">
            <p className="text-md font-semibold">审计历史</p>
            <p className="text-small text-default-500">你还没有审计记录</p>
          </div>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader className="flex gap-3">
        <div className="flex flex-col flex-1">
          <p className="text-md font-semibold">审计历史</p>
          <p className="text-small text-default-500">
            共 {auditCount?.toString() || 0} 条记录
          </p>
        </div>
      </CardHeader>
      <Divider />
      <CardBody className="gap-4">
        {auditIds.map((auditId) => (
          <AuditItem key={auditId.toString()} auditId={auditId} />
        ))}
      </CardBody>
    </Card>
  );
}

function AuditItem({ auditId }: { auditId: bigint }) {
  // 获取审计详情
  const { data: auditDetails } = useReadContract({
    address: AUDIT_CONTRACT_ADDRESS,
    abi: AUDIT_CONTRACT_ABI,
    functionName: 'getAuditDetails',
    args: [auditId],
  });

  if (!auditDetails) {
    return <div className="text-sm text-default-500">加载中...</div>;
  }

  const [user, timestamp, paidAmount, codeHash, completed] = auditDetails;

  return (
    <div className="flex flex-col gap-2 p-4 bg-default-50 rounded-lg">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">审计 #{auditId.toString()}</span>
            <Chip
              color={completed ? 'success' : 'warning'}
              variant="flat"
              size="sm"
            >
              {completed ? '已完成' : '进行中'}
            </Chip>
          </div>
          <span className="text-xs text-default-500">
            {new Date(Number(timestamp) * 1000).toLocaleString('zh-CN')}
          </span>
        </div>
        <span className="text-sm font-semibold text-primary">
          {formatEther(paidAmount)} ETH
        </span>
      </div>

      <Divider className="my-1" />

      <div className="flex flex-col gap-1">
        <span className="text-xs text-default-500">代码哈希</span>
        <code className="text-xs bg-default-100 p-2 rounded break-all">
          {codeHash}
        </code>
      </div>

      <a
        href={`https://sepolia.etherscan.io/address/${AUDIT_CONTRACT_ADDRESS}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-primary underline"
      >
        在 Etherscan 查看合约
      </a>
    </div>
  );
}
