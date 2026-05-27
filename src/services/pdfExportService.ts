import type { Report, Task } from '@/types';

export interface PDFExportConfig {
  includeIssues: boolean;
  includeDimensions: boolean;
  includeSummary: boolean;
  includeSuggestions: boolean;
  paperSize: 'a4' | 'a3' | 'letter';
  orientation: 'portrait' | 'landscape';
  watermark: boolean;
}

export const defaultExportConfig: PDFExportConfig = {
  includeIssues: true,
  includeDimensions: true,
  includeSummary: true,
  includeSuggestions: true,
  paperSize: 'a4',
  orientation: 'portrait',
  watermark: false,
};

export function generatePDFContent(
  task: Task,
  report: Report,
  config: PDFExportConfig = defaultExportConfig
): string {
  const date = new Date().toLocaleString('zh-CN');
  
  let content = `
╔══════════════════════════════════════════════════════════════════════════╗
║                      工 程 图 纸 合 规 校 核 报 告                      ║
╠══════════════════════════════════════════════════════════════════════════╣
║                                                                         ║
║  报告编号: RPT-${task.id.slice(0, 8).toUpperCase()}${' '.repeat(Math.max(0, 48 - 16 - task.id.slice(0, 8).length))}║
║  生成时间: ${date}${' '.repeat(Math.max(0, 54 - date.length))}║
║  校核系统: 智能图纸校核系统 v1.1.0                                      ║
║                                                                         ║
╚══════════════════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

【图纸基本信息】
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  文件名称: ${task.name}
  文件类型: ${task.fileType.toUpperCase()}
  文件大小: ${formatFileSize(task.fileSize)}
  创建时间: ${new Date(task.createdAt).toLocaleString('zh-CN')}

`;

  if (config.includeSummary) {
    content += `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

【校核结果摘要】
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  合规评分: ${report.summary.complianceScore} / 100
  ${generateScoreBar(report.summary.complianceScore)}
  
  识别尺寸总数: ${report.summary.totalDimensions} 个
  发现问题总数: ${report.summary.totalIssues} 个
  
  问题分布:
    ● 严重问题: ${report.summary.criticalIssues} 个  ████████████████████
    ● 警告问题: ${report.summary.warningIssues} 个  ████████████
    ● 提示信息: ${report.summary.infoIssues} 个  ██████

`;
  }

  if (config.includeIssues && report.issues.length > 0) {
    content += `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

【问题详细列表】
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

`;
    
    report.issues.forEach((issue, index) => {
      const severitySymbol = issue.severity === 'critical' ? '🔴' : 
                              issue.severity === 'warning' ? '🟡' : '🔵';
      const severityText = issue.severity === 'critical' ? '严重' : 
                          issue.severity === 'warning' ? '警告' : '提示';
      
      content += `
  ┌─────────────────────────────────────────────────────────────────┐
  │ 问题 #${index + 1} ${severitySymbol} [${severityText}]${' '.repeat(Math.max(0, 35 - 2 - String(index + 1).length - 2 - severityText.length))}│
  ├─────────────────────────────────────────────────────────────────┤
  │                                                                 │
  │ 类型: ${getIssueTypeText(issue.type)}${' '.repeat(Math.max(0, 56 - 5 - getIssueTypeText(issue.type).length))}│
  │                                                                 │
  │ 问题描述:                                                       │
  │   ${issue.description}${' '.repeat(Math.max(0, 60 - issue.description.length))}│
  │                                                                 │
  │ 整改建议:                                                       │
  │   ${issue.suggestion}${' '.repeat(Math.max(0, 60 - issue.suggestion.length))}│
  │                                                                 │
  └─────────────────────────────────────────────────────────────────┘

`;
    });
  }

  if (config.includeDimensions && report.dimensions.length > 0) {
    content += `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

【识别尺寸列表】
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  ┌──────────────┬──────────────┬──────────────┬──────────────┬──────────────┐
  │ 序号          │ 类型          │ 数值          │ 公差          │ 标注          │
  ├──────────────┼──────────────┼──────────────┼──────────────┼──────────────┤
`;
    
    report.dimensions.forEach((dim, index) => {
      const typeText = getDimensionTypeText(dim.type);
      const toleranceText = dim.tolerance ? 
        `+${dim.tolerance.upper}/${dim.tolerance.lower}` : '无';
      
      content += `  │ ${index + 1}${' '.repeat(Math.max(0, 12 - String(index + 1).length))} │ ${typeText}${' '.repeat(Math.max(0, 12 - typeText.length))} │ ${dim.value}${dim.unit}${' '.repeat(Math.max(0, 12 - String(dim.value).length - dim.unit.length))} │ ${toleranceText}${' '.repeat(Math.max(0, 12 - toleranceText.length))} │ ${dim.text}${' '.repeat(Math.max(0, 12 - dim.text.length))} │\n`;
    });
    
    content += `  └──────────────┴──────────────┴──────────────┴──────────────┴──────────────┘\n`;
  }

  if (config.includeSuggestions) {
    content += `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

【总体评估与建议】
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  本图纸共识别出 ${report.summary.totalDimensions} 个尺寸标注，
  发现 ${report.summary.totalIssues} 个问题。
  
  ${generateOverallAssessment(report.summary)}

  建议优先处理严重问题，确保图纸质量符合设计规范。
  如有疑问，请联系图纸设计人员确认。

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  报告结束

  生成系统: 智能图纸校核系统 (基于大模型 + CV 技术)
  技术支持: support@drawing-check.com

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;
  }

  return content;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function generateScoreBar(score: number): string {
  const filled = Math.round(score / 5);
  const empty = 20 - filled;
  return '█'.repeat(filled) + '░'.repeat(empty) + ` ${score}%`;
}

function getIssueTypeText(type: string): string {
  const typeMap: Record<string, string> = {
    dimension_conflict: '尺寸冲突',
    tolerance_violation: '公差违规',
    missing_dimension: '缺少尺寸',
    inconsistent_annotation: '标注不一致',
  };
  return typeMap[type] || type;
}

function getDimensionTypeText(type: string): string {
  const typeMap: Record<string, string> = {
    linear: '线性',
    angular: '角度',
    radial: '半径',
    diameter: '直径',
  };
  return typeMap[type] || type;
}

function generateOverallAssessment(summary: Report['summary']): string {
  if (summary.criticalIssues > 0) {
    return `
  ⚠️ 存在 ${summary.criticalIssues} 个严重问题，需要立即处理。
  建议在图纸发布前完成所有严重问题的整改。
`;
  } else if (summary.warningIssues > 0) {
    return `
  📋 存在 ${summary.warningIssues} 个警告问题，建议优化。
  整体质量尚可，建议在下一版中改进标注规范性。
`;
  } else {
    return `
  ✅ 未发现严重问题，图纸质量良好。
  建议保持当前设计规范和标注方式。
`;
  }
}

export function downloadPDF(
  task: Task,
  report: Report,
  config: PDFExportConfig = defaultExportConfig
): void {
  const content = generatePDFContent(task, report, config);
  
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `校核报告_${task.name}_${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToExcel(
  task: Task,
  report: Report
): void {
  let csvContent = '类型,问题描述,严重程度,整改建议\n';
  
  report.issues.forEach((issue) => {
    const severity = issue.severity === 'critical' ? '严重' : 
                    issue.severity === 'warning' ? '警告' : '提示';
    csvContent += `"${getIssueTypeText(issue.type)}","${issue.description}","${severity}","${issue.suggestion}"\n`;
  });
  
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `校核问题列表_${task.name}_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
