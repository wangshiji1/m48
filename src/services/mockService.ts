import type { Task, Dimension, Issue, Report, Drawing, Layer } from '@/types';

const generateId = () => Math.random().toString(36).substring(2, 11);

export const createMockTask = (fileName: string, fileType: 'dwg' | 'pdf', fileSize: number): Task => ({
  id: generateId(),
  name: fileName,
  status: 'pending',
  fileType,
  fileSize,
  createdAt: new Date(),
  updatedAt: new Date(),
  progress: 0,
});

export const mockDimensions: Dimension[] = [
  {
    id: 'dim-001',
    type: 'linear',
    value: 1200,
    unit: 'mm',
    tolerance: { upper: 0.5, lower: -0.2 },
    position: { x: 150, y: 200, width: 200, height: 30 },
    text: '1200 ±0.5/-0.2',
  },
  {
    id: 'dim-002',
    type: 'linear',
    value: 800,
    unit: 'mm',
    tolerance: { upper: 0.3, lower: -0.1 },
    position: { x: 400, y: 350, width: 150, height: 30 },
    text: '800 ±0.3',
  },
  {
    id: 'dim-003',
    type: 'diameter',
    value: 50,
    unit: 'mm',
    tolerance: { upper: 0.05, lower: -0.05 },
    position: { x: 600, y: 150, width: 100, height: 30 },
    text: 'Φ50 h6',
  },
  {
    id: 'dim-004',
    type: 'radial',
    value: 25,
    unit: 'mm',
    position: { x: 280, y: 450, width: 80, height: 30 },
    text: 'R25',
  },
  {
    id: 'dim-005',
    type: 'angular',
    value: 45,
    unit: '°',
    tolerance: { upper: 0.5, lower: -0.5 },
    position: { x: 500, y: 500, width: 100, height: 30 },
    text: '45° ±0.5°',
  },
  {
    id: 'dim-006',
    type: 'linear',
    value: 1200,
    unit: 'mm',
    tolerance: { upper: 0.8, lower: -0.3 },
    position: { x: 150, y: 600, width: 200, height: 30 },
    text: '1200 +0.8/-0.3',
  },
  {
    id: 'dim-007',
    type: 'linear',
    value: 350,
    unit: 'mm',
    tolerance: { upper: 0.2, lower: -0.2 },
    position: { x: 700, y: 400, width: 120, height: 30 },
    text: '350 ±0.2',
  },
  {
    id: 'dim-008',
    type: 'diameter',
    value: 30,
    unit: 'mm',
    position: { x: 850, y: 250, width: 90, height: 30 },
    text: 'Φ30',
  },
];

export const mockIssues: Issue[] = [
  {
    id: 'issue-001',
    type: 'dimension_conflict',
    severity: 'critical',
    description: '同一位置存在重复尺寸标注，数值不一致：1200 ±0.5/-0.2 与 1200 +0.8/-0.3 存在冲突',
    suggestion: '请确认正确的尺寸公差要求，删除重复或错误的标注',
    position: { x: 250, y: 400 },
    dimensionIds: ['dim-001', 'dim-006'],
    resolved: false,
  },
  {
    id: 'issue-002',
    type: 'tolerance_violation',
    severity: 'warning',
    description: '孔 Φ50 的公差标注 h6 与图纸技术要求中的 H7 不一致',
    suggestion: '请统一公差标准，建议按照 GB/T 1800.1 规范标注',
    position: { x: 650, y: 200 },
    dimensionIds: ['dim-003'],
    resolved: false,
  },
  {
    id: 'issue-003',
    type: 'missing_dimension',
    severity: 'warning',
    description: '左上角安装孔位置缺少定位尺寸标注',
    suggestion: '建议补充安装孔的水平和垂直定位尺寸',
    position: { x: 100, y: 100 },
    dimensionIds: [],
    resolved: false,
  },
  {
    id: 'issue-004',
    type: 'inconsistent_annotation',
    severity: 'info',
    description: '尺寸标注样式不统一：部分使用 ± 符号，部分使用 +/ - 分开标注',
    suggestion: '建议统一标注样式，保持图纸美观规范',
    position: { x: 400, y: 300 },
    dimensionIds: ['dim-001', 'dim-002', 'dim-006'],
    resolved: false,
  },
  {
    id: 'issue-005',
    type: 'tolerance_violation',
    severity: 'critical',
    description: '轴径 Φ30 未标注公差，根据配合要求应标注公差等级',
    suggestion: '请根据配合性质补充合适的公差标注，建议采用 IT7 级公差',
    position: { x: 880, y: 300 },
    dimensionIds: ['dim-008'],
    resolved: false,
  },
];

export const mockLayers: Layer[] = [
  { id: 'layer-001', name: '轮廓线', visible: true, color: '#000000' },
  { id: 'layer-002', name: '尺寸标注', visible: true, color: '#0066cc' },
  { id: 'layer-003', name: '中心线', visible: true, color: '#cc0000' },
  { id: 'layer-004', name: '技术要求', visible: true, color: '#006600' },
  { id: 'layer-005', name: '剖面线', visible: true, color: '#666666' },
];

export const mockDrawing: Drawing = {
  id: 'drawing-001',
  taskId: '',
  width: 1200,
  height: 800,
  layers: mockLayers,
  metadata: {
    title: '机械零件图',
    scale: '1:2',
    projection: '第一角投影',
    unit: 'mm',
    standard: 'GB/T 4457-2002',
  },
};

export const generateMockReport = (taskId: string): Report => ({
  taskId,
  summary: {
    totalDimensions: mockDimensions.length,
    totalIssues: mockIssues.length,
    criticalIssues: mockIssues.filter((i) => i.severity === 'critical').length,
    warningIssues: mockIssues.filter((i) => i.severity === 'warning').length,
    infoIssues: mockIssues.filter((i) => i.severity === 'info').length,
    complianceScore: 72,
  },
  issues: mockIssues,
  dimensions: mockDimensions,
  generatedAt: new Date(),
});

export const simulateProcessing = async (
  taskId: string,
  onProgress: (stage: string, progress: number) => void
): Promise<{ dimensions: Dimension[]; report: Report; drawing: Drawing }> => {
  const stages = [
    { name: '正在解析图纸...', duration: 1500, progressStart: 0, progressEnd: 25 },
    { name: '正在抽取尺寸...', duration: 2000, progressStart: 25, progressEnd: 55 },
    { name: '正在语义识别...', duration: 1800, progressStart: 55, progressEnd: 75 },
    { name: '正在合规校核...', duration: 1500, progressStart: 75, progressEnd: 95 },
    { name: '生成报告中...', duration: 800, progressStart: 95, progressEnd: 100 },
  ];

  for (const stage of stages) {
    const steps = 10;
    const stepDuration = stage.duration / steps;
    const progressStep = (stage.progressEnd - stage.progressStart) / steps;

    for (let i = 0; i <= steps; i++) {
      await new Promise((resolve) => setTimeout(resolve, stepDuration));
      const currentProgress = Math.round(stage.progressStart + progressStep * i);
      onProgress(stage.name, Math.min(currentProgress, 100));
    }
  }

  return {
    dimensions: mockDimensions,
    report: generateMockReport(taskId),
    drawing: { ...mockDrawing, taskId },
  };
};

export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

export const formatDate = (date: Date): string => {
  return new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getStatusText = (status: Task['status']): string => {
  const statusMap: Record<Task['status'], string> = {
    pending: '待处理',
    uploading: '上传中',
    parsing: '解析中',
    analyzing: '分析中',
    completed: '已完成',
    error: '处理失败',
  };
  return statusMap[status];
};

export const getStatusColor = (status: Task['status']): string => {
  const colorMap: Record<Task['status'], string> = {
    pending: 'bg-gray-100 text-gray-600',
    uploading: 'bg-blue-100 text-blue-600',
    parsing: 'bg-yellow-100 text-yellow-600',
    analyzing: 'bg-purple-100 text-purple-600',
    completed: 'bg-green-100 text-green-600',
    error: 'bg-red-100 text-red-600',
  };
  return colorMap[status];
};

export const getSeverityColor = (severity: Issue['severity']): string => {
  const colorMap: Record<Issue['severity'], string> = {
    critical: 'bg-status-critical text-white',
    warning: 'bg-status-warning text-white',
    info: 'bg-status-info text-white',
  };
  return colorMap[severity];
};

export const getSeverityText = (severity: Issue['severity']): string => {
  const textMap: Record<Issue['severity'], string> = {
    critical: '严重',
    warning: '警告',
    info: '提示',
  };
  return textMap[severity];
};

export const getIssueTypeText = (type: Issue['type']): string => {
  const typeMap: Record<Issue['type'], string> = {
    dimension_conflict: '尺寸冲突',
    tolerance_violation: '公差违规',
    missing_dimension: '缺少尺寸',
    inconsistent_annotation: '标注不一致',
  };
  return typeMap[type];
};
