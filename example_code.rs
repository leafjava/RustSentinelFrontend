// 示例 Rust 代码 - 用于测试审计功能
// 这段代码包含一些常见的安全问题

use std::collections::HashMap;

pub struct Vault {
    balances: HashMap<String, u64>,
    owner: String,
}

impl Vault {
    pub fn new(owner: String) -> Self {
        Vault {
            balances: HashMap::new(),
            owner,
        }
    }

    // 潜在问题：没有权限检查
    pub fn withdraw(&mut self, user: &str, amount: u64) -> Result<(), String> {
        let balance = self.balances.get(user).unwrap_or(&0);
        
        if *balance < amount {
            return Err("Insufficient balance".to_string());
        }
        
        // 潜在问题：整数下溢风险
        self.balances.insert(user.to_string(), balance - amount);
        Ok(())
    }

    // 潜在问题：没有验证调用者身份
    pub fn set_owner(&mut self, new_owner: String) {
        self.owner = new_owner;
    }

    pub fn deposit(&mut self, user: &str, amount: u64) {
        let balance = self.balances.get(user).unwrap_or(&0);
        // 潜在问题：整数溢出风险
        self.balances.insert(user.to_string(), balance + amount);
    }
}
