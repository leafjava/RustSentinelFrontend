'use client';
import { useAccount, useBalance, useChainId } from 'wagmi';
import { Card, CardBody, CardHeader } from '@heroui/card';
import { Chip } from '@heroui/chip';
import { Divider } from '@heroui/divider';

export default function WalletInfo() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { data: balance } = useBalance({
    address: address,
  });

  if (!isConnected) {
    return (
      <Card className="max-w-md">
        <CardBody>
          <p className="text-center text-default-500">
            请先连接钱包以查看信息
          </p>
        </CardBody>
      </Card>
    );
  }

  const getNetworkName = (id: number) => {
    switch (id) {
      case 1:
        return 'Ethereum Mainnet';
      case 11155111:
        return 'Sepolia Testnet';
      case 97:
        return 'BSC Testnet';
      case 56:
        return 'BSC Mainnet';
      case 1337:
        return 'Localhost';
      default:
        return `Chain ${id}`;
    }
  };

  return (
    <Card className="max-w-md">
      <CardHeader className="flex gap-3">
        <div className="flex flex-col">
          <p className="text-md font-semibold">钱包信息</p>
          <p className="text-small text-default-500">当前连接的钱包详情</p>
        </div>
      </CardHeader>
      <Divider />
      <CardBody className="gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <span className="text-small text-default-500">网络</span>
            <Chip color="primary" variant="flat" size="sm">
              {getNetworkName(chainId)}
            </Chip>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-small text-default-500">Chain ID</span>
            <span className="text-small font-mono">{chainId}</span>
          </div>
          
          <Divider className="my-2" />
          
          <div className="flex flex-col gap-1">
            <span className="text-small text-default-500">钱包地址</span>
            <code className="text-xs bg-default-100 p-2 rounded-lg break-all">
              {address}
            </code>
          </div>
          
          <Divider className="my-2" />
          
          <div className="flex justify-between items-center">
            <span className="text-small text-default-500">余额</span>
            <div className="flex items-center gap-2">
              <span className="text-small font-semibold">
                {balance ? Number(balance.formatted).toFixed(4) : '0.0000'}
              </span>
              <Chip color="success" variant="dot" size="sm">
                {balance?.symbol || 'ETH'}
              </Chip>
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
