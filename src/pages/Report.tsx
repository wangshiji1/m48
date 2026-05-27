import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FileText, Download, AlertTriangle, AlertCircle, Info, CheckCircle, FileDown, Eye, ArrowLeft, Clock, CheckSquare, Lightbulb, Search, BookOpen, GitCompare, Settings2, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { generateMockReport, formatDate, formatFileSize, getSeverityColor, getSeverityText, getIssueTypeText } from '@/services/mockService';
import { searchDesignStandards, categoryNames, getStandardsByCategory, type StandardMatch, type DesignStandard } from '@/services/designStandardService';
import { mockVersions, compareVersions, formatChangeDescription, type CompareResult, type VersionInfo } from '@/services/versionCompareService';
import { downloadPDF, exportToExcel, defaultExportConfig, type PDFExportConfig } from '@/services/pdfExportService';
import type { Issue, Report as ReportType } from '@/types';

export function Report() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getTaskById, currentTask, report, setReport, activeTab, setActiveTab, setSelectedIssue } = useAppStore();
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  
  const [standardQuery, setStandardQuery] = useState('');
  const [standardCategory, setStandardCategory] = useState<string>('all');
  const [standardResults, setStandardResults] = useState<StandardMatch[]>([]);
  const [selectedStandard, setSelectedStandard] = useState<DesignStandard | null>(null);
  
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [compareVersionA, setCompareVersionA] = useState<string>('v1');
  const [compareVersionB, setCompareVersionB] = useState<string>('v3');
  const [compareResult, setCompareResult] = useState<CompareResult | null>(null);
  
  const [exportConfig, setExportConfig] = useState<PDFExportConfig>(defaultExportConfig);

  const task = id ? getTaskById(id) : currentTask;

  useEffect(() => {
    if (task && !report) {
      const mockReport = generateMockReport(task.id);
      setReport(mockReport);
    }
  }, [task, report, setReport]);

  const reportData: ReportType | null = report || (task ? generateMockReport(task.id) : null);

  if (!task || !reportData) {
    return (
      <div className="card p-12 text-center">
        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">未找到报告信息</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 btn-primary"
        >
          返回首页
        </button>
      </div>
    );
  }

  const filteredIssues = filterSeverity === 'all'
    ? reportData.issues
    : reportData.issues.filter((i) => i.severity === filterSeverity);

  const handleExport = (format: 'pdf' | 'excel') => {
    if (format === 'pdf') {
      downloadPDF(task, reportData, exportConfig);
    } else {
      exportToExcel(task, reportData);
    }
  };

  const handleSearchStandards = () => {
    if (standardCategory === 'all') {
      setStandardResults(searchDesignStandards(standardQuery));
    } else {
      setStandardResults(searchDesignStandards(standardQuery, standardCategory));
    }
  };

  const handleCompare = () => {
    const versionA = mockVersions.find(v => v.id === compareVersionA);
    const versionB = mockVersions.find(v => v.id === compareVersionB);
    if (versionA && versionB) {
      const result = compareVersions(versionA, versionB);
      setCompareResult(result);
    }
  };

  const tabs = [
    { id: 'overview', label: '问题总览' },
    { id: 'details', label: '问题详情' },
    { id: 'dimensions', label: '尺寸列表' },
    { id: 'standards', label: '设计规范' },
    { id: 'version', label: '版本比对' },
    { id: 'export', label: '报告导出' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-gray-800">{task.name}</h2>
            <p className="text-sm text-gray-500">
              {formatFileSize(task.fileSize)} · 生成于 {formatDate(reportData.generatedAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(`/analysis/${task.id}`)}
            className="btn-secondary flex items-center gap-2"
          >
            <Eye className="w-4 h-4" />
            查看图纸
          </button>
          <button
            onClick={() => handleExport('pdf')}
            className="btn-primary flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            导出PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">合规评分</span>
            <CheckCircle className="w-5 h-5 text-accent-500" />
          </div>
          <p className="text-3xl font-bold text-accent-600">{reportData.summary.complianceScore}</p>
          <p className="text-xs text-gray-400 mt-1">满分 100 分</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">识别尺寸</span>
            <FileText className="w-5 h-5 text-primary-500" />
          </div>
          <p className="text-3xl font-bold text-primary-600">{reportData.summary.totalDimensions}</p>
          <p className="text-xs text-gray-400 mt-1">个尺寸标注</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">严重问题</span>
            <AlertCircle className="w-5 h-5 text-status-critical" />
          </div>
          <p className="text-3xl font-bold text-status-critical">{reportData.summary.criticalIssues}</p>
          <p className="text-xs text-gray-400 mt-1">需要立即处理</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">警告问题</span>
            <AlertTriangle className="w-5 h-5 text-status-warning" />
          </div>
          <p className="text-3xl font-bold text-status-warning">{reportData.summary.warningIssues}</p>
          <p className="text-xs text-gray-400 mt-1">建议优化</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">提示信息</span>
            <Info className="w-5 h-5 text-status-info" />
          </div>
          <p className="text-3xl font-bold text-status-info">{reportData.summary.infoIssues}</p>
          <p className="text-xs text-gray-400 mt-1">优化建议</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex border-b border-gray-200 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-4 font-medium text-sm transition-colors relative whitespace-nowrap ${
                activeTab === tab.id
                  ? 'text-primary-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600" />
              )}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-800 mb-4">问题类型分布</h3>
                  <div className="space-y-3">
                    {['dimension_conflict', 'tolerance_violation', 'missing_dimension', 'inconsistent_annotation'].map((type) => {
                      const count = reportData.issues.filter((i) => i.type === type).length;
                      const percentage = (count / reportData.issues.length) * 100;
                      return (
                        <div key={type}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">{getIssueTypeText(type as Issue['type'])}</span>
                            <span className="font-medium">{count} 个 ({percentage.toFixed(0)}%)</span>
                          </div>
                          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary-500 rounded-full transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800 mb-4">严重程度分布</h3>
                  <div className="flex items-center justify-center gap-8">
                    <div className="relative w-40 h-40">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="80" cy="80" r="70" fill="none" stroke="#e5e7eb" strokeWidth="20" />
                        {reportData.issues.map((issue, index) => {
                          const severityColors: Record<string, string> = {
                            critical: '#e53e3e',
                            warning: '#ed8936',
                            info: '#3182ce',
                          };
                          const count = reportData.issues.filter((i) => i.severity === issue.severity).length;
                          const percentage = (count / reportData.issues.length) * 100;
                          const offset = reportData.issues
                            .slice(0, index)
                            .reduce((acc, i) => {
                              const c = reportData.issues.filter((item) => item.severity === i.severity).length;
                              return acc + (c / reportData.issues.length) * 100;
                            }, 0);
                          return (
                            <circle
                              key={issue.severity}
                              cx="80"
                              cy="80"
                              r="70"
                              fill="none"
                              stroke={severityColors[issue.severity]}
                              strokeWidth="20"
                              strokeDasharray={`${percentage * 4.4} 440`}
                              strokeDashoffset={`${-offset * 4.4}`}
                            />
                          );
                        })}
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold text-gray-800">{reportData.summary.totalIssues}</span>
                        <span className="text-sm text-gray-500">总问题</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-status-critical" />
                        <span className="text-sm text-gray-600">严重: {reportData.summary.criticalIssues}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-status-warning" />
                        <span className="text-sm text-gray-600">警告: {reportData.summary.warningIssues}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-status-info" />
                        <span className="text-sm text-gray-600">提示: {reportData.summary.infoIssues}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-4">校核摘要</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-start gap-3 mb-4">
                    <Lightbulb className="w-5 h-5 text-accent-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-800">总体评估</p>
                      <p className="text-sm text-gray-600 mt-1">
                        本图纸共识别出 {reportData.summary.totalDimensions} 个尺寸标注，发现 {reportData.summary.totalIssues} 个问题。
                        其中 {reportData.summary.criticalIssues} 个严重问题需要优先处理，建议在图纸发布前完成整改。
                        整体合规评分为 {reportData.summary.complianceScore} 分，属于中等水平。
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-primary-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-800">处理建议</p>
                      <p className="text-sm text-gray-600 mt-1">
                        建议优先处理尺寸冲突和公差违规问题，这些问题可能影响产品质量。
                        对于标注不一致等问题，可以在下一版图纸中统一规范。
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'details' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">筛选:</span>
                  {['all', 'critical', 'warning', 'info'].map((severity) => (
                    <button
                      key={severity}
                      onClick={() => setFilterSeverity(severity)}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                        filterSeverity === severity
                          ? 'bg-primary-100 text-primary-700'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {severity === 'all' ? '全部' : getSeverityText(severity as Issue['severity'])}
                    </button>
                  ))}
                </div>
                <span className="text-sm text-gray-500">共 {filteredIssues.length} 个问题</span>
              </div>

              <div className="space-y-4">
                {filteredIssues.map((issue) => (
                  <div
                    key={issue.id}
                    className={`border rounded-lg p-4 transition-all cursor-pointer ${
                      selectedIssueId === issue.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => {
                      setSelectedIssueId(selectedIssueId === issue.id ? null : issue.id);
                      setSelectedIssue(issue);
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(issue.severity)}`}>
                          {getSeverityText(issue.severity)}
                        </span>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                              {getIssueTypeText(issue.type)}
                            </span>
                          </div>
                          <p className="font-medium text-gray-800">{issue.description}</p>
                        </div>
                      </div>
                      <CheckSquare className={`w-5 h-5 ${issue.resolved ? 'text-green-500' : 'text-gray-300'}`} />
                    </div>

                    {selectedIssueId === issue.id && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="flex items-start gap-2 mb-3">
                          <Lightbulb className="w-4 h-4 text-accent-600 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-gray-700">整改建议</p>
                            <p className="text-sm text-gray-600 mt-1">{issue.suggestion}</p>
                          </div>
                        </div>
                        {issue.dimensionIds.length > 0 && (
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500">关联尺寸:</span>
                            {issue.dimensionIds.map((dimId) => (
                              <span
                                key={dimId}
                                className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded font-mono"
                              >
                                {dimId}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'dimensions' && (
            <div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">标注文本</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">类型</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">数值</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">公差</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.dimensions.map((dim) => {
                      const hasIssue = reportData.issues.some((i) => i.dimensionIds.includes(dim.id));
                      return (
                        <tr key={dim.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <span className="font-mono font-medium text-primary-600">{dim.text}</span>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">
                            {dim.type === 'linear' && '线性'}
                            {dim.type === 'angular' && '角度'}
                            {dim.type === 'radial' && '半径'}
                            {dim.type === 'diameter' && '直径'}
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-mono">{dim.value} {dim.unit}</span>
                          </td>
                          <td className="py-3 px-4">
                            {dim.tolerance ? (
                              <span className="text-sm text-status-warning font-mono">
                                +{dim.tolerance.upper}/{dim.tolerance.lower}
                              </span>
                            ) : (
                              <span className="text-sm text-gray-400">无</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {hasIssue ? (
                              <span className="flex items-center gap-1 text-sm text-status-warning">
                                <AlertTriangle className="w-4 h-4" />
                                存在问题
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-sm text-status-success">
                                <CheckCircle className="w-4 h-4" />
                                正常
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'standards' && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={standardQuery}
                    onChange={(e) => setStandardQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearchStandards()}
                    placeholder="搜索设计规范、公差标准、制图规范..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <select
                  value={standardCategory}
                  onChange={(e) => setStandardCategory(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="all">全部类别</option>
                  {Object.entries(categoryNames).map(([key, name]) => (
                    <option key={key} value={key}>{name}</option>
                  ))}
                </select>
                <button
                  onClick={handleSearchStandards}
                  className="btn-primary flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4" />
                  检索
                </button>
              </div>

              {standardResults.length > 0 ? (
                <div className="space-y-3">
                  <p className="text-sm text-gray-500">找到 {standardResults.length} 条相关标准</p>
                  {standardResults.map((result) => (
                    <div
                      key={result.standard.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-all ${
                        selectedStandard?.id === result.standard.id
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedStandard(
                        selectedStandard?.id === result.standard.id ? null : result.standard
                      )}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-sm text-primary-600 bg-primary-100 px-2 py-0.5 rounded">
                              {result.standard.code}
                            </span>
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                              {categoryNames[result.standard.category]}
                            </span>
                          </div>
                          <p className="font-medium text-gray-800">{result.standard.name}</p>
                          <p className="text-sm text-gray-500 mt-1">{result.standard.description}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-accent-600">{result.relevance}%</p>
                          <p className="text-xs text-gray-400">相关度</p>
                        </div>
                      </div>
                      {selectedStandard?.id === result.standard.id && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <p className="text-sm text-gray-600">{result.standard.content}</p>
                          <div className="flex items-center gap-4 mt-3">
                            <span className="text-xs text-gray-400">版本: {result.standard.version}</span>
                            <span className="text-xs text-gray-400">更新: {result.standard.updatedAt}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">输入关键词搜索设计规范</p>
                  <p className="text-sm text-gray-400 mt-2">例如：公差、尺寸标注、表面粗糙度等</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'version' && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">原始版本</label>
                  <select
                    value={compareVersionA}
                    onChange={(e) => setCompareVersionA(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-md"
                  >
                    {mockVersions.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.version} - {v.description} ({v.date})
                      </option>
                    ))}
                  </select>
                </div>
                <GitCompare className="w-6 h-6 text-gray-400 mt-6" />
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">对比版本</label>
                  <select
                    value={compareVersionB}
                    onChange={(e) => setCompareVersionB(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-md"
                  >
                    {mockVersions.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.version} - {v.description} ({v.date})
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleCompare}
                  className="btn-primary flex items-center gap-2 mt-6"
                >
                  <GitCompare className="w-4 h-4" />
                  执行比对
                </button>
              </div>

              {compareResult && (
                <div className="space-y-4">
                  <div className="grid grid-cols-4 gap-4">
                    <div className="card p-4 bg-green-50 border-green-200">
                      <p className="text-sm text-gray-500">新增尺寸</p>
                      <p className="text-2xl font-bold text-green-600">{compareResult.summary.addedCount}</p>
                    </div>
                    <div className="card p-4 bg-red-50 border-red-200">
                      <p className="text-sm text-gray-500">删除尺寸</p>
                      <p className="text-2xl font-bold text-red-600">{compareResult.summary.removedCount}</p>
                    </div>
                    <div className="card p-4 bg-yellow-50 border-yellow-200">
                      <p className="text-sm text-gray-500">修改尺寸</p>
                      <p className="text-2xl font-bold text-yellow-600">{compareResult.summary.modifiedCount}</p>
                    </div>
                    <div className="card p-4 bg-gray-50 border-gray-200">
                      <p className="text-sm text-gray-500">未变更</p>
                      <p className="text-2xl font-bold text-gray-600">{compareResult.summary.unchangedCount}</p>
                    </div>
                  </div>

                  <div className="card overflow-hidden">
                    <div className="p-4 bg-gray-50 border-b">
                      <h3 className="font-semibold text-gray-800">变更详情</h3>
                    </div>
                    <div className="divide-y">
                      {compareResult.addedDimensions.map((change) => (
                        <div key={change.dimensionId} className="p-4">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded">新增</span>
                            <span className="font-mono text-sm">{change.newText}</span>
                          </div>
                          <p className="text-sm text-gray-500 pl-1">
                            {formatChangeDescription(change)}
                          </p>
                        </div>
                      ))}
                      {compareResult.removedDimensions.map((change) => (
                        <div key={change.dimensionId} className="p-4">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded">删除</span>
                            <span className="font-mono text-sm line-through text-gray-500">{change.oldText}</span>
                          </div>
                          <p className="text-sm text-gray-500 pl-1">
                            {formatChangeDescription(change)}
                          </p>
                        </div>
                      ))}
                      {compareResult.modifiedDimensions.map((change) => (
                        <div key={change.dimensionId} className="p-4">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded">修改</span>
                            <span className="font-mono text-sm">
                              <span className="line-through text-gray-500">{change.oldText}</span>
                              <span className="mx-2">→</span>
                              <span className="text-primary-600">{change.newText}</span>
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 pl-1">
                            {formatChangeDescription(change)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {!compareResult && (
                <div className="text-center py-12">
                  <GitCompare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">选择两个版本进行比对</p>
                  <p className="text-sm text-gray-400 mt-2">系统将识别尺寸方面的变更</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'export' && (
            <div className="max-w-2xl mx-auto">
              <h3 className="font-semibold text-gray-800 mb-6 text-center">导出校核报告</h3>
              
              <div className="card p-6 mb-6">
                <h4 className="font-medium text-gray-800 mb-4 flex items-center gap-2">
                  <Settings2 className="w-4 h-4" />
                  导出配置
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exportConfig.includeSummary}
                      onChange={(e) => setExportConfig({ ...exportConfig, includeSummary: e.target.checked })}
                      className="w-4 h-4 text-primary-600"
                    />
                    <span className="text-sm">包含摘要</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exportConfig.includeIssues}
                      onChange={(e) => setExportConfig({ ...exportConfig, includeIssues: e.target.checked })}
                      className="w-4 h-4 text-primary-600"
                    />
                    <span className="text-sm">包含问题详情</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exportConfig.includeDimensions}
                      onChange={(e) => setExportConfig({ ...exportConfig, includeDimensions: e.target.checked })}
                      className="w-4 h-4 text-primary-600"
                    />
                    <span className="text-sm">包含尺寸列表</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exportConfig.includeSuggestions}
                      onChange={(e) => setExportConfig({ ...exportConfig, includeSuggestions: e.target.checked })}
                      className="w-4 h-4 text-primary-600"
                    />
                    <span className="text-sm">包含整改建议</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <button
                  onClick={() => handleExport('pdf')}
                  className="card p-6 hover:border-primary-500 transition-colors group"
                >
                  <div className="w-16 h-16 bg-red-100 rounded-xl flex items-center justify-center mb-4 mx-auto group-hover:bg-red-200 transition-colors">
                    <FileDown className="w-8 h-8 text-red-600" />
                  </div>
                  <h4 className="font-semibold text-gray-800 text-center mb-2">PDF 格式</h4>
                  <p className="text-sm text-gray-500 text-center">
                    适合打印和分享的完整报告
                  </p>
                </button>
                <button
                  onClick={() => handleExport('excel')}
                  className="card p-6 hover:border-primary-500 transition-colors group"
                >
                  <div className="w-16 h-16 bg-green-100 rounded-xl flex items-center justify-center mb-4 mx-auto group-hover:bg-green-200 transition-colors">
                    <FileDown className="w-8 h-8 text-green-600" />
                  </div>
                  <h4 className="font-semibold text-gray-800 text-center mb-2">Excel 格式</h4>
                  <p className="text-sm text-gray-500 text-center">
                    适合数据统计和分析
                  </p>
                </button>
              </div>

              <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-800 mb-2">报告内容包含</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    图纸基本信息和合规评分
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    问题统计分析和严重程度分布
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    详细问题列表和整改建议
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    尺寸标注明细和公差信息
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
