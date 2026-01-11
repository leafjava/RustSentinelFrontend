'use client'

import { useState, useRef, useEffect } from 'react'
import { Card, CardBody, CardHeader } from '@heroui/card'
import { Tooltip } from '@heroui/tooltip'
import { Chip } from '@heroui/chip'

interface CodeIssue {
  line: number
  startCol: number
  endCol: number
  severity: 'high' | 'medium' | 'low'
  title: string
  description: string
  suggestion?: string
  code?: string
}

interface InteractiveCodeEditorProps {
  code: string
  onChange: (code: string) => void
  issues?: CodeIssue[]
  readOnly?: boolean
}

export function InteractiveCodeEditor({ 
  code, 
  onChange, 
  issues = [],
  readOnly = false 
}: InteractiveCodeEditorProps) {
  const [selectedIssue, setSelectedIssue] = useState<CodeIssue | null>(null)
  const [hoveredLine, setHoveredLine] = useState<number | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const lines = code.split('\n')

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-red-500 bg-red-100 dark:bg-red-900/20'
      case 'medium': return 'text-orange-500 bg-orange-100 dark:bg-orange-900/20'
      case 'low': return 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/20'
      default: return 'text-gray-500 bg-gray-100 dark:bg-gray-900/20'
    }
  }

  const getSeverityBorder = (severity: string) => {
    switch (severity) {
      case 'high': return 'border-red-500'
      case 'medium': return 'border-orange-500'
      case 'low': return 'border-yellow-500'
      default: return 'border-gray-500'
    }
  }

  const getIssuesForLine = (lineNum: number) => {
    return issues.filter(issue => issue.line === lineNum)
  }

  const handleLineClick = (lineNum: number) => {
    const lineIssues = getIssuesForLine(lineNum)
    if (lineIssues.length > 0) {
      setSelectedIssue(lineIssues[0])
    }
  }

  const scrollToLine = (lineNum: number) => {
    if (textareaRef.current) {
      const lineHeight = 24 // 估算的行高
      textareaRef.current.scrollTop = (lineNum - 1) * lineHeight
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 问题统计 */}
      {issues.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          <Chip 
            color="danger" 
            variant="flat"
            size="sm"
          >
            {issues.filter(i => i.severity === 'high').length} 高危
          </Chip>
          <Chip 
            color="warning" 
            variant="flat"
            size="sm"
          >
            {issues.filter(i => i.severity === 'medium').length} 中危
          </Chip>
          <Chip 
            color="default" 
            variant="flat"
            size="sm"
          >
            {issues.filter(i => i.severity === 'low').length} 低危
          </Chip>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 代码编辑器 */}
        <div className="lg:col-span-2">
          <Card>
            <CardBody className="p-0">
              <div className="flex">
                {/* 行号 + 问题标记 */}
                <div className="flex-shrink-0 bg-default-100 dark:bg-default-50 select-none">
                  {lines.map((_, index) => {
                    const lineNum = index + 1
                    const lineIssues = getIssuesForLine(lineNum)
                    const hasIssue = lineIssues.length > 0
                    const highestSeverity = hasIssue 
                      ? lineIssues.reduce((max, issue) => 
                          issue.severity === 'high' ? 'high' : 
                          issue.severity === 'medium' && max !== 'high' ? 'medium' : max
                        , 'low' as 'high' | 'medium' | 'low')
                      : null

                    return (
                      <div
                        key={lineNum}
                        className={`
                          flex items-center gap-2 px-3 py-0.5 text-xs font-mono
                          ${hasIssue ? 'cursor-pointer hover:bg-default-200 dark:hover:bg-default-100' : ''}
                          ${hoveredLine === lineNum ? 'bg-default-200 dark:bg-default-100' : ''}
                        `}
                        style={{ height: '24px' }}
                        onClick={() => hasIssue && handleLineClick(lineNum)}
                        onMouseEnter={() => setHoveredLine(lineNum)}
                        onMouseLeave={() => setHoveredLine(null)}
                      >
                        {/* 问题指示器 */}
                        {hasIssue && (
                          <Tooltip content={lineIssues[0].title}>
                            <div 
                              className={`w-2 h-2 rounded-full ${
                                highestSeverity === 'high' ? 'bg-red-500' :
                                highestSeverity === 'medium' ? 'bg-orange-500' :
                                'bg-yellow-500'
                              }`}
                            />
                          </Tooltip>
                        )}
                        {/* 行号 */}
                        <span className="text-default-400 w-8 text-right">
                          {lineNum}
                        </span>
                      </div>
                    )
                  })}
                </div>

                {/* 代码内容 */}
                <div className="flex-1 relative">
                  <textarea
                    ref={textareaRef}
                    value={code}
                    onChange={(e) => !readOnly && onChange(e.target.value)}
                    readOnly={readOnly}
                    className="w-full h-full p-3 font-mono text-sm bg-transparent resize-none focus:outline-none"
                    style={{ 
                      minHeight: '500px',
                      lineHeight: '24px',
                      tabSize: 4
                    }}
                    spellCheck={false}
                  />
                  
                  {/* 代码高亮层（可选，用于显示问题标记） */}
                  <div 
                    className="absolute top-0 left-0 w-full h-full pointer-events-none p-3 font-mono text-sm overflow-hidden"
                    style={{ lineHeight: '24px' }}
                  >
                    {lines.map((line, index) => {
                      const lineNum = index + 1
                      const lineIssues = getIssuesForLine(lineNum)
                      
                      return (
                        <div key={lineNum} className="relative" style={{ height: '24px' }}>
                          {lineIssues.map((issue, issueIndex) => {
                            const beforeText = line.substring(0, issue.startCol)
                            const issueText = line.substring(issue.startCol, issue.endCol)
                            
                            return (
                              <span
                                key={issueIndex}
                                className={`absolute ${getSeverityColor(issue.severity)}`}
                                style={{
                                  left: `${beforeText.length * 0.6}em`,
                                  borderBottom: `2px wavy ${
                                    issue.severity === 'high' ? '#ef4444' :
                                    issue.severity === 'medium' ? '#f97316' :
                                    '#eab308'
                                  }`,
                                  width: `${issueText.length * 0.6}em`,
                                  height: '20px'
                                }}
                              />
                            )
                          })}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* 问题详情面板 */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardHeader>
              <h3 className="text-lg font-semibold">
                {selectedIssue ? '问题详情' : '问题列表'}
              </h3>
            </CardHeader>
            <CardBody className="gap-3">
              {selectedIssue ? (
                // 显示选中问题的详情
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <Chip 
                      color={
                        selectedIssue.severity === 'high' ? 'danger' :
                        selectedIssue.severity === 'medium' ? 'warning' :
                        'default'
                      }
                      size="sm"
                    >
                      {selectedIssue.severity === 'high' ? '高危' :
                       selectedIssue.severity === 'medium' ? '中危' : '低危'}
                    </Chip>
                    <span className="text-xs text-default-500">
                      第 {selectedIssue.line} 行
                    </span>
                  </div>

                  <div>
                    <h4 className="font-semibold text-sm mb-2">
                      {selectedIssue.title}
                    </h4>
                    <p className="text-sm text-default-600">
                      {selectedIssue.description}
                    </p>
                  </div>

                  {selectedIssue.code && (
                    <div>
                      <h5 className="text-xs font-semibold mb-1 text-default-500">
                        问题代码：
                      </h5>
                      <pre className="text-xs bg-default-100 dark:bg-default-50 p-2 rounded overflow-x-auto">
                        <code>{selectedIssue.code}</code>
                      </pre>
                    </div>
                  )}

                  {selectedIssue.suggestion && (
                    <div>
                      <h5 className="text-xs font-semibold mb-1 text-success-600">
                        修复建议：
                      </h5>
                      <p className="text-sm text-default-600">
                        {selectedIssue.suggestion}
                      </p>
                    </div>
                  )}

                  <button
                    onClick={() => setSelectedIssue(null)}
                    className="text-sm text-primary hover:underline"
                  >
                    ← 返回问题列表
                  </button>
                </div>
              ) : (
                // 显示所有问题列表
                <div className="flex flex-col gap-2">
                  {issues.length === 0 ? (
                    <p className="text-sm text-default-400 text-center py-8">
                      暂无问题
                    </p>
                  ) : (
                    issues.map((issue, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setSelectedIssue(issue)
                          scrollToLine(issue.line)
                        }}
                        className={`
                          text-left p-3 rounded-lg border-l-4 
                          ${getSeverityBorder(issue.severity)}
                          hover:bg-default-100 dark:hover:bg-default-50
                          transition-colors
                        `}
                      >
                        <div className="flex items-start gap-2">
                          <Chip 
                            color={
                              issue.severity === 'high' ? 'danger' :
                              issue.severity === 'medium' ? 'warning' :
                              'default'
                            }
                            size="sm"
                            variant="flat"
                          >
                            L{issue.line}
                          </Chip>
                          <div className="flex-1">
                            <p className="text-sm font-medium">
                              {issue.title}
                            </p>
                            <p className="text-xs text-default-500 mt-1 line-clamp-2">
                              {issue.description}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}
