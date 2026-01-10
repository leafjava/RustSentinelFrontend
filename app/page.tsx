"use client";

import { useState } from "react";
import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Textarea } from "@heroui/input";
import { Spinner } from "@heroui/spinner";
import { title } from "@/components/primitives";

export default function Home() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState("等待审计...");
  const [loading, setLoading] = useState(false);

  const handleAudit = async () => {
    if (!code || code.trim() === "") {
      setResult("⚠️ 请先粘贴代码！");
      return;
    }

    setLoading(true);
    setResult("正在审计中...");

    try {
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

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const auditResult = data.choices[0].message.content;
      setResult(auditResult);
    } catch (error) {
      setResult(`❌ 错误: ${error instanceof Error ? error.message : "未知错误"}`);
      console.error("审计失败:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="flex flex-col items-center gap-6 py-8 md:py-10 px-4">
      <div className="text-center">
        <h1 className={title({ size: "lg" })}>
          🛡️ RustSentinel 智能审计终端
        </h1>
      </div>

      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="w-full">
          <CardHeader className="pb-3">
            <h2 className="text-xl font-semibold">输入 Rust 代码</h2>
          </CardHeader>
          <CardBody className="gap-4">
            <Textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="粘贴代码..."
              minRows={20}
              maxRows={30}
              classNames={{
                input: "font-mono text-sm",
              }}
            />
            <Button
              color="primary"
              size="lg"
              onClick={handleAudit}
              isLoading={loading}
              className="w-full"
            >
              {loading ? "审计中..." : "🚀 开始审计"}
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
    </section>
  );
}
