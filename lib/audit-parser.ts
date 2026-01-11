/**
 * 审计结果解析器
 * 从 AI 返回的审计报告中提取代码问题
 */

export interface CodeIssue {
  line: number
  startCol: number
  endCol: number
  severity: 'high' | 'medium' | 'low'
  title: string
  description: string
  suggestion?: string
  code?: string
}

/**
 * 解析审计结果，提取代码问题
 * @param auditResult AI 返回的审计报告（Markdown 格式）
 * @param sourceCode 原始代码
 * @returns 代码问题列表
 */
export function parseAuditResult(auditResult: string, sourceCode: string): CodeIssue[] {
  const issues: CodeIssue[] = []
  
  // 尝试多种解析策略
  
  // 策略 1: 解析结构化的 Markdown 报告
  const structuredIssues = parseStructuredReport(auditResult, sourceCode)
  if (structuredIssues.length > 0) {
    issues.push(...structuredIssues)
  }
  
  // 策略 2: 通过关键词匹配查找问题
  const keywordIssues = parseByKeywords(auditResult, sourceCode)
  if (keywordIssues.length > 0) {
    issues.push(...keywordIssues)
  }
  
  // 策略 3: 查找代码片段引用
  const codeRefIssues = parseCodeReferences(auditResult, sourceCode)
  if (codeRefIssues.length > 0) {
    issues.push(...codeRefIssues)
  }
  
  // 去重（基于行号和标题）
  const uniqueIssues = issues.filter((issue, index, self) =>
    index === self.findIndex(i => 
      i.line === issue.line && 
      i.title === issue.title &&
      i.severity === issue.severity
    )
  )
  
  // 按行号排序
  uniqueIssues.sort((a, b) => a.line - b.line)
  
  return uniqueIssues
}

/**
 * 解析结构化的 Markdown 报告
 */
function parseStructuredReport(report: string, sourceCode: string): CodeIssue[] {
  const issues: CodeIssue[] = []
  const lines = sourceCode.split('\n')
  
  // 匹配风险等级
  const riskLevelMatch = report.match(/##\s*风险等级[：:]\s*(高危|中危|低危|High|Medium|Low)/i)
  const severity = riskLevelMatch 
    ? (riskLevelMatch[1].toLowerCase().includes('高') || riskLevelMatch[1].toLowerCase() === 'high' ? 'high' :
       riskLevelMatch[1].toLowerCase().includes('中') || riskLevelMatch[1].toLowerCase() === 'medium' ? 'medium' : 'low')
    : 'medium'
  
  // 匹配攻击原理部分
  const attackMatch = report.match(/##\s*攻击原理[：:]?\s*\n([\s\S]*?)(?=\n##|$)/i)
  const attackDescription = attackMatch ? attackMatch[1].trim() : ''
  
  // 匹配缓解措施
  const mitigationMatch = report.match(/##\s*缓解措施[：:]?\s*\n([\s\S]*?)(?=\n##|$)/i)
  const mitigation = mitigationMatch ? mitigationMatch[1].trim() : ''
  
  // 尝试从报告中提取具体的代码行
  const codeMatches = report.matchAll(/```rust\n([\s\S]*?)```/g)
  for (const match of codeMatches) {
    const codeSnippet = match[1].trim()
    // 在源代码中查找这段代码
    const lineIndex = lines.findIndex(line => line.includes(codeSnippet.split('\n')[0]))
    if (lineIndex !== -1) {
      issues.push({
        line: lineIndex + 1,
        startCol: 0,
        endCol: lines[lineIndex].length,
        severity,
        title: extractTitle(report),
        description: attackDescription.substring(0, 200),
        suggestion: mitigation.substring(0, 200),
        code: codeSnippet
      })
    }
  }
  
  return issues
}

/**
 * 通过关键词匹配查找问题
 */
function parseByKeywords(report: string, sourceCode: string): CodeIssue[] {
  const issues: CodeIssue[] = []
  const lines = sourceCode.split('\n')
  
  // 定义问题关键词和对应的严重程度
  const keywords = [
    { pattern: /缓冲区溢出|buffer overflow/i, severity: 'high' as const, title: '缓冲区溢出风险' },
    { pattern: /整数溢出|integer overflow/i, severity: 'high' as const, title: '整数溢出风险' },
    { pattern: /未检查|unchecked/i, severity: 'medium' as const, title: '未检查的返回值' },
    { pattern: /空指针|null pointer/i, severity: 'high' as const, title: '空指针解引用' },
    { pattern: /数据竞争|data race/i, severity: 'high' as const, title: '数据竞争' },
    { pattern: /内存泄漏|memory leak/i, severity: 'medium' as const, title: '内存泄漏' },
    { pattern: /不安全|unsafe/i, severity: 'medium' as const, title: '不安全代码块' },
    { pattern: /panic|unwrap/i, severity: 'low' as const, title: '可能的 Panic' },
  ]
  
  // 只有当报告中明确提到问题时才标注
  keywords.forEach(({ pattern, severity, title }) => {
    if (pattern.test(report)) {
      // 在源代码中查找相关的行（只标注一次）
      let found = false
      lines.forEach((line, index) => {
        if (!found && line.trim().length > 0) {
          // 查找最可能有问题的行
          if (
            (pattern.source.includes('unwrap') && line.includes('unwrap')) ||
            (pattern.source.includes('unsafe') && line.includes('unsafe')) ||
            (pattern.source.includes('缓冲区') && /\[\d+\]/.test(line)) ||
            (pattern.source.includes('整数') && /\+|\-|\*|\//.test(line))
          ) {
            issues.push({
              line: index + 1,
              startCol: 0,
              endCol: line.length,
              severity,
              title,
              description: `在第 ${index + 1} 行检测到 ${title}`,
              suggestion: '请查看审计报告了解详细的修复建议'
            })
            found = true // 只标注第一个匹配的行
          }
        }
      })
    }
  })
  
  return issues
}

/**
 * 查找代码片段引用
 */
function parseCodeReferences(report: string, sourceCode: string): CodeIssue[] {
  const issues: CodeIssue[] = []
  const lines = sourceCode.split('\n')
  
  // 匹配报告中提到的函数名
  const functionMatches = report.matchAll(/`([a-zA-Z_][a-zA-Z0-9_]*)`/g)
  const mentionedFunctions = new Set<string>()
  
  for (const match of functionMatches) {
    mentionedFunctions.add(match[1])
  }
  
  // 在源代码中查找这些函数
  lines.forEach((line, index) => {
    mentionedFunctions.forEach(funcName => {
      if (line.includes(`fn ${funcName}`) || line.includes(`${funcName}(`)) {
        // 确定严重程度
        const severity = report.toLowerCase().includes('高危') || report.toLowerCase().includes('high') ? 'high' :
                        report.toLowerCase().includes('中危') || report.toLowerCase().includes('medium') ? 'medium' : 'low'
        
        issues.push({
          line: index + 1,
          startCol: line.indexOf(funcName),
          endCol: line.indexOf(funcName) + funcName.length,
          severity,
          title: `函数 ${funcName} 存在安全问题`,
          description: '此函数在审计报告中被标记为存在潜在安全风险',
          suggestion: '请查看审计报告了解详细信息'
        })
      }
    })
  })
  
  return issues
}

/**
 * 从报告中提取标题
 */
function extractTitle(report: string): string {
  // 尝试提取第一个二级标题
  const titleMatch = report.match(/##\s*([^\n]+)/)
  if (titleMatch) {
    return titleMatch[1].trim()
  }
  
  // 尝试提取风险类型
  const riskMatch = report.match(/(缓冲区溢出|整数溢出|未检查|空指针|数据竞争|内存泄漏)/i)
  if (riskMatch) {
    return riskMatch[1]
  }
  
  return '安全问题'
}

/**
 * 创建示例问题（用于演示）
 * 只在无法从报告中提取问题时使用
 */
export function createDemoIssues(sourceCode: string): CodeIssue[] {
  const lines = sourceCode.split('\n')
  const issues: CodeIssue[] = []
  const processedLines = new Set<number>() // 避免重复标注同一行
  
  lines.forEach((line, index) => {
    if (processedLines.has(index)) return
    
    // 检测 unwrap() - 只标注一次
    if (line.includes('unwrap()') && !line.trim().startsWith('//')) {
      issues.push({
        line: index + 1,
        startCol: line.indexOf('unwrap()'),
        endCol: line.indexOf('unwrap()') + 8,
        severity: 'medium',
        title: '使用了 unwrap()',
        description: 'unwrap() 在遇到 None 或 Err 时会导致 panic，建议使用更安全的错误处理方式',
        suggestion: '使用 match、if let 或 ? 操作符进行错误处理',
        code: line.trim()
      })
      processedLines.add(index)
      return
    }
    
    // 检测 expect() - 只标注一次
    if (line.includes('expect(') && !line.trim().startsWith('//')) {
      issues.push({
        line: index + 1,
        startCol: line.indexOf('expect('),
        endCol: line.indexOf('expect(') + 7,
        severity: 'medium',
        title: '使用了 expect()',
        description: 'expect() 在遇到错误时会导致 panic，建议使用更安全的错误处理方式',
        suggestion: '使用 match、if let 或 ? 操作符进行错误处理',
        code: line.trim()
      })
      processedLines.add(index)
      return
    }
    
    // 检测 unsafe - 只标注一次
    if (line.includes('unsafe') && !line.trim().startsWith('//')) {
      issues.push({
        line: index + 1,
        startCol: line.indexOf('unsafe'),
        endCol: line.indexOf('unsafe') + 6,
        severity: 'high',
        title: '不安全代码块',
        description: 'unsafe 代码块绕过了 Rust 的安全检查，可能导致未定义行为',
        suggestion: '确保 unsafe 代码块中的操作是安全的，并添加详细的注释说明安全性',
        code: line.trim()
      })
      processedLines.add(index)
      return
    }
    
    // 检测直接数组索引访问 - 只标注一次
    const arrayAccessMatch = line.match(/\w+\[(\d+)\]/)
    if (arrayAccessMatch && !line.trim().startsWith('//') && !line.includes('let')) {
      issues.push({
        line: index + 1,
        startCol: line.indexOf('['),
        endCol: line.indexOf(']') + 1,
        severity: 'medium',
        title: '直接数组索引访问',
        description: '直接使用索引访问数组可能导致越界 panic',
        suggestion: '使用 get() 方法进行安全的数组访问：arr.get(index)',
        code: line.trim()
      })
      processedLines.add(index)
      return
    }
    
    // 检测 panic! - 只标注一次
    if (line.includes('panic!') && !line.trim().startsWith('//')) {
      issues.push({
        line: index + 1,
        startCol: line.indexOf('panic!'),
        endCol: line.indexOf('panic!') + 6,
        severity: 'low',
        title: '显式 panic',
        description: 'panic! 会导致程序崩溃，应该只在不可恢复的错误时使用',
        suggestion: '考虑使用 Result 类型返回错误，让调用者决定如何处理',
        code: line.trim()
      })
      processedLines.add(index)
      return
    }
  })
  
  return issues
}
