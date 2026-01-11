'use client';
import { useReadContract } from 'wagmi';
import { Card, CardBody, CardHeader } from '@heroui/card';
import { Chip } from '@heroui/chip';
import { Divider } from '@heroui/divider';
import { formatEther } from 'viem';
import { AUDIT_CONTRACT_ADDRESS, AUDIT_CONTRACT_ABI, CONTRACT_INFO } from '@/lib/contracts/audit-contract';

export default function ContractInfo() {
  // 读取合约信息
  const { data: auditFee } = useReadContract({
    address: AUDIT_CONTRACT_ADDRESS,
    abi: AUDIT_CONTRACT_ABI,
    functionName: 'auditFee',
  });

  const { data: totalRevenue } = useReadContract({
    address: AUDIT_CONTRACT_ADDRESS,
    abi: AUDIT_CONTRACT_ABI,
    functionName: 'totalRevenue',
  });

  const { data: nextAuditId } = useReadContract({
    address: AUDIT_CONTRACT_ADDRESS,
    abi: AUDIT_CONTRACT_ABI,
    functionName: 'nextAuditId',
  });

  const { data: contractBalance } = useReadContract({
    address: AUDIT_CONTRACT_ADDRESS,
    abi: AUDIT_CONTRACT_ABI,
    functionName: 'getBalance',
  });

  return (
    <Card className="max-w-md">
      <CardHeader className="flex gap-3">
        <div className="flex flex-col">
          <p className="text-md font-semibold">合约信息</p>
          <p className="text-small text-default-500">RustAuditPayment</p>
        </div>
        <Chip color="success" variant="dot" size="sm">
          Sepolia
        </Chip>
      </CardHeader>
      <Divider />
      <CardBody className="gap-3">
        <div className="flex justify-between items-center">
          <span className="text-small text-default-500">合约地址</span>
          <a
            href={CONTRACT_INFO.explorerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-primary underline font-mono"
          >
            {AUDIT_CONTRACT_ADDRESS.slice(0, 6)}...{AUDIT_CONTRACT_ADDRESS.slice(-4)}
          </a>
        </div>

        <Divider className="my-1" />

        <div className="flex justify-between items-center">
          <span className="text-small text-default-500">审计费用</span>
          <span className="text-small font-semibold">
            {auditFee ? formatEther(auditFee) : '...'} ETH
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-small text-default-500">总收入</span>
          <span className="text-small font-semibold">
            {totalRevenue ? formatEther(totalRevenue) : '...'} ETH
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-small text-default-500">合约余额</span>
          <span className="text-small font-semibold">
            {contractBalance ? formatEther(contractBalance) : '...'} ETH
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-small text-default-500">审计总数</span>
          <span className="text-small font-semibold">
            {nextAuditId ? (Number(nextAuditId) - 1).toString() : '0'}
          </span>
        </div>

        <Divider className="my-1" />

        <div className="flex flex-col gap-1">
          <span className="text-xs text-default-500">部署时间</span>
          <span className="text-xs">
            {new Date(CONTRACT_INFO.deployedAt).toLocaleString('zh-CN')}
          </span>
        </div>
      </CardBody>
    </Card>
  );
}
