"use client";

import { useState, useEffect } from "react";
import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Spinner } from "@heroui/spinner";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/modal";
import { Tabs, Tab } from "@heroui/tabs";
import { title } from "@/components/primitives";
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi';
import { formatEther } from 'viem';
import { AUDIT_CONTRACT_ADDRESS, AUDIT_CONTRACT_ABI } from '@/lib/contracts/audit-contract';
import { InteractiveCodeEditor } from '@/components/interactive-code-editor';
import { parseAuditResult, createDemoIssues, type CodeIssue } from '@/lib/audit-parser';

export default function Home() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState("等待审计...");
  const [loading, setLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [codeHash, setCodeHash] = useState("");
  const [codeIssues, setCodeIssues] = useState<CodeIssue[]>([]);
  const [viewMode, setViewMode] = useState<'editor' | 'report'>('editor');
  
  const { address, isConnected } = useAccount();
  
  // 读取审计费用
  const { data: auditFee } = useReadContract({
    address: AUDIT_CONTRACT_ADDRESS,
    abi: AUDIT_CONTRACT_ABI,
    functionName: 'auditFee',
  });

  // 写入合约
  const { writeContract, data: hash, isPending: isPaymentPending } = useWriteContract();
  
  // 等待交易确认
  const { isLoading: isConfirming, isSuccess: isPaymentSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  // 支付成功后自动开始审计
  useEffect(() => {
    if (isPaymentSuccess && code && !loading) {
      performAudit();
    }
  }, [isPaymentSuccess]);

  const performAudit = async () => {
    setShowPaymentModal(false);
    setLoading(true);
    setResult("✅ 支付成功！正在审计中...");

    console.log('🚀 开始审计，代码长度:', code.length);

    try {
      console.log('📡 发送请求到后端...');
      const response = await fetch("http://localhost:8000/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [
            {
              role: "system",
              content: "你是一个智能合约安全专家，请分析代码漏洞（逻辑漏洞/权限绕过），输出Markdown格式的：风险等级、攻击原理、修复代码。"
            },
            {
              role: "user",
              content: code
            }
          ],
          temperature: 0.2,
          max_tokens: 2048
        }),
      });

      console.log('📥 收到响应，状态:', response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      console.log('📦 解析 JSON...');
      const data = await response.json();
      console.log('✅ 数据解析成功:', data);

      if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        console.error('❌ 响应格式错误:', data);
        throw new Error('响应格式错误：缺少 choices 或 message');
      }

      const auditResult = data.choices[0].message.content;
      console.log('📝 审计结果长度:', auditResult.length);
      setResult(auditResult);
      
      // 解析审计结果，提取代码问题
      const issues = parseAuditResult(auditResult, code);
      console.log('🔍 提取到的问题数量:', issues.length);
      setCodeIssues(issues);
      
      // 如果没有提取到问题，尝试使用演示模式
      if (issues.length === 0) {
        const demoIssues = createDemoIssues(code);
        if (demoIssues.length > 0) {
          console.log('📌 使用演示模式，问题数量:', demoIssues.length);
          setCodeIssues(demoIssues);
        }
      }
    } catch (error) {
      console.error('❌ 审计失败:', error);
      const errorMessage = error instanceof Error ? error.message : "未知错误";
      setResult(`❌ 错误: ${errorMessage}\n\n请检查：\n1. 后端服务是否正常运行\n2. 浏览器控制台是否有 CORS 错误\n3. 后端返回的数据格式是否正确`);
    } finally {
      setLoading(false);
      console.log('🏁 审计流程结束');
    }
  };

  const handleAudit = async () => {
    if (!code || code.trim() === "") {
      setResult("⚠️ 请先粘贴代码！");
      return;
    }

    // 检查钱包连接
    if (!isConnected) {
      setResult("⚠️ 请先连接钱包！");
      return;
    }

    // 显示付费弹窗
    setShowPaymentModal(true);
  };

  const handlePayment = async () => {
    if (!auditFee) {
      alert('无法获取审计费用');
      return;
    }

    // 生成代码哈希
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
      console.error('支付失败:', err);
      setResult(`❌ 支付失败: ${err instanceof Error ? err.message : "未知错误"}`);
    }
  };

  return (
    <section className="flex flex-col items-center gap-6 py-8 md:py-10 px-4">
      <div className="text-center">
        <h1 className={title({ size: "lg" })}>
          🛡️ RustSentinel 智能审计终端
        </h1>
      </div>

      {/* 视图切换 */}
      <Tabs 
        selectedKey={viewMode} 
        onSelectionChange={(key) => setViewMode(key as 'editor' | 'report')}
        size="lg"
        color="primary"
      >
        <Tab key="editor" title="📝 交互式编辑器" />
        <Tab key="report" title="📊 审计报告" />
      </Tabs>

      <div className="w-full max-w-7xl">
        {viewMode === 'editor' ? (
          // 交互式代码编辑器视图
          <div className="flex flex-col gap-4">
            <InteractiveCodeEditor
              code={code}
              onChange={setCode}
              issues={codeIssues}
            />
            
            <div className="flex justify-center">
              <Button
                color="primary"
                size="lg"
                onClick={handleAudit}
                isLoading={loading}
                isDisabled={!isConnected}
                className="min-w-[200px]"
              >
                {loading ? "审计中..." : isConnected ? "🚀 开始审计" : "请先连接钱包"}
              </Button>
            </div>
          </div>
        ) : (
          // 传统报告视图
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="w-full">
              <CardHeader className="pb-3">
                <h2 className="text-xl font-semibold">输入 Rust 代码</h2>
              </CardHeader>
              <CardBody className="gap-4">
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="粘贴代码..."
                  className="w-full min-h-[500px] p-3 font-mono text-sm bg-default-100 dark:bg-default-50 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                  spellCheck={false}
                />
                <Button
                  color="primary"
                  size="lg"
                  onClick={handleAudit}
                  isLoading={loading}
                  isDisabled={!isConnected}
                  className="w-full"
                >
                  {loading ? "审计中..." : isConnected ? "🚀 开始审计" : "请先连接钱包"}
                </Button>
              </CardBody>
            </Card>

            <Card className="w-full">
              <CardHeader className="pb-3">
                <h2 className="text-xl font-semibold">审计报告</h2>
              </CardHeader>
              <CardBody>
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-full gap-4">
                    <Spinner size="lg" />
                    <p className="text-default-500">正在分析代码...</p>
                  </div>
                ) : (
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <pre className="whitespace-pre-wrap font-sans text-sm">
                      {result}
                    </pre>
                  </div>
                )}
              </CardBody>
            </Card>
          </div>
        )}
      </div>

      {/* 付费确认弹窗 */}
      <Modal 
        isOpen={showPaymentModal} 
        onClose={() => setShowPaymentModal(false)}
        size="lg"
      >
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">
            💰 支付审计费用
          </ModalHeader>
          <ModalBody>
            <div className="flex flex-col gap-4">
              <div className="p-4 bg-warning-50 rounded-lg">
                <p className="text-sm text-warning-700">
                  ⚠️ 开始审计前需要支付小额费用
                </p>
              </div>

              <div className="flex justify-between items-center p-4 bg-default-100 rounded-lg">
                <span className="text-sm font-semibold">审计费用</span>
                <span className="text-lg font-bold text-primary">
                  {auditFee ? formatEther(auditFee) : '...'} ETH
                </span>
              </div>

              <div className="flex flex-col gap-2 text-sm text-default-500">
                <p>✅ 支付后立即开始审计</p>
                <p>✅ 审计记录永久保存在区块链</p>
                <p>✅ 可在审计历史中查看</p>
              </div>

              {isPaymentPending && (
                <div className="p-3 bg-primary-50 rounded-lg text-sm text-primary-700">
                  ⏳ 等待 MetaMask 确认...
                </div>
              )}

              {isConfirming && (
                <div className="p-3 bg-primary-50 rounded-lg text-sm text-primary-700">
                  ⏳ 交易确认中，请稍候...
                </div>
              )}

              {isPaymentSuccess && (
                <div className="p-3 bg-success-50 rounded-lg text-sm text-success-700">
                  ✅ 支付成功！正在启动审计...
                </div>
              )}
            </div>
          </ModalBody>
          <ModalFooter>
            <Button 
              color="danger" 
              variant="light" 
              onPress={() => setShowPaymentModal(false)}
              isDisabled={isPaymentPending || isConfirming}
            >
              取消
            </Button>
            <Button 
              color="primary" 
              onPress={handlePayment}
              isLoading={isPaymentPending || isConfirming}
              isDisabled={!auditFee}
            >
              {isPaymentPending ? '等待确认...' : isConfirming ? '确认中...' : '确认支付'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </section>
  );
}
