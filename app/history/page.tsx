"use client";

import { useState, useEffect } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@heroui/button";
import { Spinner } from "@heroui/spinner";
import { Pagination } from "@heroui/pagination";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure } from "@heroui/modal";
import { title } from "@/components/primitives";

interface AuditRecord {
  id: number;
  code: string;
  result: string;
  code_length: number;
  result_length: number;
  inference_time: number;
  created_at: string;
}

export default function HistoryPage() {
  const [records, setRecords] = useState<AuditRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageSize] = useState(10);
  const [selectedRecord, setSelectedRecord] = useState<AuditRecord | null>(null);
  const { isOpen, onOpen, onClose } = useDisclosure();

  const fetchHistory = async (currentPage: number) => {
    setLoading(true);
    try {
      const response = await fetch(
        `http://localhost:8000/api/history?page=${currentPage}&page_size=${pageSize}`
      );
      const data = await response.json();
      setRecords(data.records);
      setTotal(data.total);
    } catch (error) {
      console.error("获取历史记录失败:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory(page);
  }, [page]);

  const handleView = (record: AuditRecord) => {
    setSelectedRecord(record);
    onOpen();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("确定要删除这条记录吗？")) return;

    try {
      await fetch(`http://localhost:8000/api/history/${id}`, {
        method: "DELETE",
      });
      fetchHistory(page);
    } catch (error) {
      console.error("删除失败:", error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("zh-CN");
  };

  const formatTime = (seconds: number) => {
    if (seconds < 60) {
      return `${seconds.toFixed(1)} 秒`;
    }
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes} 分 ${secs} 秒`;
  };

  return (
    <section className="flex flex-col items-center gap-6 py-8 md:py-10 px-4">
      <div className="text-center">
        <h1 className={title({ size: "lg" })}>📜 审计历史记录</h1>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Spinner size="lg" />
        </div>
      ) : (
        <div className="w-full max-w-7xl">
          <div className="mb-4 text-default-500">
            共 {total} 条记录
          </div>

          <div className="space-y-4">
            {records.map((record) => (
              <Card key={record.id} className="w-full">
                <CardBody>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <span className="text-sm text-default-500">
                          ID: {record.id}
                        </span>
                        <span className="text-sm text-default-500">
                          {formatDate(record.created_at)}
                        </span>
                        <span className="text-sm text-success">
                          推理时间: {formatTime(record.inference_time)}
                        </span>
                      </div>
                      <div className="text-sm text-default-600 mb-2">
                        代码长度: {record.code_length} 字符 | 报告长度: {record.result_length} 字符
                      </div>
                      <div className="text-sm text-default-700 line-clamp-2 font-mono bg-default-100 p-2 rounded">
                        {record.code}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        size="sm"
                        color="primary"
                        variant="flat"
                        onPress={() => handleView(record)}
                      >
                        查看详情
                      </Button>
                      <Button
                        size="sm"
                        color="danger"
                        variant="flat"
                        onPress={() => handleDelete(record.id)}
                      >
                        删除
                      </Button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>

          {total > pageSize && (
            <div className="flex justify-center mt-8">
              <Pagination
                total={Math.ceil(total / pageSize)}
                page={page}
                onChange={setPage}
                showControls
              />
            </div>
          )}
        </div>
      )}

      <Modal isOpen={isOpen} onClose={onClose} size="5xl" scrollBehavior="inside">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                审计详情 - ID: {selectedRecord?.id}
              </ModalHeader>
              <ModalBody>
                {selectedRecord && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold mb-2">审计信息</h3>
                      <div className="text-sm space-y-1">
                        <p>时间: {formatDate(selectedRecord.created_at)}</p>
                        <p>推理时间: {formatTime(selectedRecord.inference_time)}</p>
                        <p>代码长度: {selectedRecord.code_length} 字符</p>
                        <p>报告长度: {selectedRecord.result_length} 字符</p>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold mb-2">输入代码</h3>
                      <pre className="bg-default-100 p-4 rounded overflow-x-auto text-sm font-mono">
                        {selectedRecord.code}
                      </pre>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold mb-2">审计报告</h3>
                      <div className="bg-default-100 p-4 rounded overflow-x-auto text-sm whitespace-pre-wrap">
                        {selectedRecord.result}
                      </div>
                    </div>
                  </div>
                )}
              </ModalBody>
              <ModalFooter>
                <Button color="primary" onPress={onClose}>
                  关闭
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </section>
  );
}
