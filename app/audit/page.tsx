import { title } from "@/components/primitives";
import ContractInfo from "@/components/contract-info";
import StartAuditButton from "@/components/start-audit-button";
import AuditHistory from "@/components/audit-history";

export default function AuditPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className={title()}>Rust 代码审计</h1>
        <p className="text-default-500 mt-2">
          支付小额费用，开始你的 Rust 代码安全审计
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 左侧：合约信息 */}
        <div className="flex flex-col gap-6">
          <ContractInfo />
        </div>

        {/* 右侧：开始审计 */}
        <div className="flex flex-col gap-6">
          <div className="p-6 bg-default-50 rounded-lg">
            <h2 className="text-lg font-semibold mb-4">开始审计</h2>
            <StartAuditButton />
          </div>
        </div>
      </div>

      {/* 审计历史 */}
      <div>
        <h2 className="text-xl font-semibold mb-4">我的审计历史</h2>
        <AuditHistory />
      </div>
    </div>
  );
}
