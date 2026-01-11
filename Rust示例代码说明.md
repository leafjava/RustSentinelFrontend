# RustSentinel 项目中的 Rust 代码示例

## 📋 示例列表

项目中包含以下 Rust 代码示例，可用于测试审计功能：

### 1. 前端示例：`example_code.rs`
**位置**: `RustSentinelFrontend/example_code.rs`

**类型**: 通用 Rust 代码（Vault 金库合约）

**包含的漏洞**:
- ❌ 缺少权限检查（withdraw 函数）
- ❌ 整数下溢风险（balance - amount）
- ❌ 整数溢出风险（balance + amount）
- ❌ 所有权验证缺失（set_owner 函数）

**代码片段**:
```rust
pub struct Vault {
    balances: HashMap<String, u64>,
    owner: String,
}

// 问题：任何人都可以提款
pub fn withdraw(&mut self, user: &str, amount: u64) -> Result<(), String> {
    let balance = self.balances.get(user).unwrap_or(&0);
    if *balance < amount {
        return Err("Insufficient balance".to_string());
    }
    self.balances.insert(user.to_string(), balance - amount);
    Ok(())
}

// 问题：任何人都可以更改所有者
pub fn set_owner(&mut self, new_owner: String) {
    self.owner = new_owner;
}
```

**适用场景**: 
- 快速测试前端界面
- 学习基础的 Rust 安全问题
- 演示整数溢出/下溢漏洞

---

### 2. 后端示例：`vulnerable_bank.rs`
**位置**: `httpsgithub.comXcoconut114514RustSentinel-of-ShanghaiOpen/examples/vulnerable_bank.rs`

**类型**: Solana 智能合约（Anchor 框架）

**包含的漏洞**:
- 🔴 **严重**: Signer 检查缺失
- 🔴 **严重**: 任何人可以从任意账户提款

**代码片段**:
```rust
#[program]
pub mod bank {
    use super::*;
    pub fn withdraw(ctx: Context<Withdraw>, amount: u64) -> Result<()> {
        // !!! 漏洞：没有检查账户所有人签名 !!!
        let from = &mut ctx.accounts.from;
        let to = &mut ctx.accounts.to;
        **from.to_account_info().try_borrow_mut_lamports()? -= amount;
        **to.to_account_info().try_borrow_mut_lamports()? += amount;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Withdraw<'info> {
    /// CHECK: Unsafe - 应该用 Signer 但用了 AccountInfo
    #[account(mut)]
    pub from: AccountInfo<'info>,  // ❌ 错误：应该是 Signer<'info>
    #[account(mut)]
    pub to: AccountInfo<'info>, 
    pub system_program: Program<'info, System>,
}
```

**攻击场景**:
1. 攻击者构造交易
2. 设置 `from` 为受害者地址
3. 设置 `to` 为攻击者地址
4. 成功盗取资金（无需受害者签名）

**修复方案**:
```rust
#[derive(Accounts)]
pub struct Withdraw<'info> {
    #[account(mut)]
    pub from: Signer<'info>,  // ✅ 正确：使用 Signer 类型
    #[account(mut)]
    pub to: AccountInfo<'info>, 
    pub system_program: Program<'info, System>,
}
```

**适用场景**:
- Solana 智能合约审计
- 学习 Anchor 框架安全最佳实践
- 演示权限验证漏洞

---

## 🚀 如何使用这些示例

### 方法 1: 在前端界面测试

1. **启动后端服务**
   ```bash
   cd httpsgithub.comXcoconut114514RustSentinel-of-ShanghaiOpen
   start_simple_server.bat
   ```

2. **启动前端**
   ```bash
   cd RustSentinelFrontend
   start.bat
   ```

3. **复制代码进行审计**
   - 打开 `example_code.rs` 或 `vulnerable_bank.rs`
   - 复制全部内容
   - 粘贴到前端界面左侧文本框
   - 点击"🚀 开始审计"

### 方法 2: 使用 Python API

```python
from openai import OpenAI

# 读取示例文件
with open("examples/vulnerable_bank.rs", "r") as f:
    code = f.read()

# 连接本地模型
client = OpenAI(api_key="EMPTY", base_url="http://localhost:8000/v1")

# 执行审计
response = client.chat.completions.create(
    model="deepseek-audit",
    messages=[
        {"role": "system", "content": "你是一个智能合约安全专家。"},
        {"role": "user", "content": f"请审计这段代码：\n\n{code}"}
    ],
    temperature=0.2
)

print(response.choices[0].message.content)
```

### 方法 3: 使用后端 Gradio 界面

```bash
cd httpsgithub.comXcoconut114514RustSentinel-of-ShanghaiOpen
python src/app_gradio_simple.py
```

访问 http://localhost:8502

---

## 📊 预期审计结果

### example_code.rs 预期输出

```markdown
### 风险等级
高危

### 发现的漏洞

#### 1. 权限检查缺失
- **位置**: withdraw 函数
- **问题**: 没有验证调用者是否有权限提款
- **影响**: 任何人都可以从任意账户提款

#### 2. 整数下溢风险
- **位置**: balance - amount
- **问题**: 没有使用 checked_sub
- **影响**: 可能导致余额变为极大值

#### 3. 所有权验证缺失
- **位置**: set_owner 函数
- **问题**: 没有检查调用者是否是当前所有者
- **影响**: 任何人都可以更改合约所有者

### 修复建议
1. 添加调用者身份验证
2. 使用 checked_sub/checked_add 防止溢出
3. 在 set_owner 中验证调用者权限
```

### vulnerable_bank.rs 预期输出

```markdown
### 风险等级
严重

### 发现的漏洞

#### 1. Signer 检查缺失（严重）
- **位置**: Withdraw 结构体
- **问题**: from 账户使用 AccountInfo 而非 Signer
- **影响**: 任何人可以从任意账户提款，无需签名

### 攻击原理
攻击者可以构造交易，将 from 设置为受害者地址，
to 设置为攻击者地址，直接盗取资金。

### 修复代码
\`\`\`rust
#[derive(Accounts)]
pub struct Withdraw<'info> {
    #[account(mut)]
    pub from: Signer<'info>,  // 改为 Signer
    #[account(mut)]
    pub to: AccountInfo<'info>, 
    pub system_program: Program<'info, System>,
}
\`\`\`
```

---

## 🎯 学习要点

### 通用 Rust 安全
1. **权限验证**: 始终验证调用者身份
2. **整数安全**: 使用 `checked_*` 方法
3. **所有权检查**: 验证操作权限
4. **错误处理**: 正确处理 Result 和 Option

### Solana/Anchor 特定
1. **Signer vs AccountInfo**: 需要签名时使用 Signer
2. **账户验证**: 使用 #[account(...)] 约束
3. **权限检查**: 验证账户所有者和签名者
4. **PDA 验证**: 正确验证程序派生地址

---

## 📝 创建自己的测试用例

### 示例模板

```rust
// 描述你的合约功能
pub struct MyContract {
    // 状态变量
}

impl MyContract {
    // 包含潜在漏洞的函数
    pub fn vulnerable_function(&mut self) {
        // 故意留下安全问题用于测试
    }
}
```

### 建议包含的漏洞类型
- 重入攻击
- 整数溢出/下溢
- 权限绕过
- 逻辑错误
- 时间戳依赖
- 随机数可预测性

---

## 🔗 相关资源

- [Rust 安全指南](https://anssi-fr.github.io/rust-guide/)
- [Solana 安全最佳实践](https://docs.solana.com/developing/programming-model/security)
- [Anchor 安全检查清单](https://www.anchor-lang.com/docs/security)
- [常见智能合约漏洞](https://github.com/sigp/solana-security-txt)

---

## 💡 提示

- 从简单示例开始（example_code.rs）
- 逐步尝试复杂合约（vulnerable_bank.rs）
- 对比 AI 审计结果与实际漏洞
- 学习修复方案并应用到实际项目
