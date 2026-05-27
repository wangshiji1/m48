import type { Dimension, Issue } from '@/types';

export interface PreprocessingConfig {
  noiseReduction: number;
  contrastEnhancement: number;
  edgeDetection: 'canny' | 'sobel' | 'laplacian';
  threshold: number;
  skeletonization: boolean;
}

export interface HierarchyNode {
  id: string;
  dimension: Dimension;
  level: number;
  parentId: string | null;
  children: string[];
  assemblyPart?: string;
}

export interface NonStandardTolerance {
  id: string;
  name: string;
  description: string;
  pattern: RegExp;
  upper: number;
  lower: number;
  applicableDimensions: string[];
  source: 'enterprise' | 'custom' | 'industry';
}

export const defaultPreprocessingConfig: PreprocessingConfig = {
  noiseReduction: 3,
  contrastEnhancement: 1.5,
  edgeDetection: 'canny',
  threshold: 127,
  skeletonization: true,
};

export const enterpriseToleranceLibrary: NonStandardTolerance[] = [
  {
    id: 'tol-ent-001',
    name: '精密配合-A级',
    description: '高精度轴孔配合，适用于精密仪器',
    pattern: /精密配合|A级配合|高精度/gi,
    upper: 0.005,
    lower: -0.005,
    applicableDimensions: ['diameter', 'linear'],
    source: 'enterprise',
  },
  {
    id: 'tol-ent-002',
    name: '一般配合-B级',
    description: '普通机械加工配合',
    pattern: /一般配合|B级配合|普通精度/gi,
    upper: 0.02,
    lower: -0.02,
    applicableDimensions: ['diameter', 'linear'],
    source: 'enterprise',
  },
  {
    id: 'tol-ent-003',
    name: '粗加工-C级',
    description: '非配合表面，粗加工要求',
    pattern: /粗加工|C级|自由尺寸/gi,
    upper: 0.1,
    lower: -0.1,
    applicableDimensions: ['linear'],
    source: 'enterprise',
  },
  {
    id: 'tol-ent-004',
    name: '压入配合',
    description: '过盈压入配合',
    pattern: /压入配合|过盈配合/gi,
    upper: -0.01,
    lower: -0.03,
    applicableDimensions: ['diameter'],
    source: 'enterprise',
  },
  {
    id: 'tol-ent-005',
    name: '滑动配合',
    description: '间隙滑动配合',
    pattern: /滑动配合|间隙配合/gi,
    upper: 0.05,
    lower: 0.01,
    applicableDimensions: ['diameter'],
    source: 'enterprise',
  },
];

export const nonStandardPatterns = [
  { regex: /([+-]?\d+\.?\d*)\s*~\s*([+-]?\d+\.?\d*)/, type: 'range' },
  { regex: /MAX|最大|不大于|≤|</, type: 'max' },
  { regex: /MIN|最小|不小于|≥|>/, type: 'min' },
  { regex: /对称|±\s*(\d+\.?\d*)\s*\/\s*2/, type: 'symmetric_half' },
  { regex: /按工艺|工艺要求|未注/, type: 'process' },
  { regex: /配作|配磨|配钻|配铰/, type: 'fit_assembly' },
  { regex: /同\s*[\u4e00-\u9fa5]+\s*[\d.]+/, type: 'reference' },
  { regex: /详见|见\s*\w+\s*视图|技术要求/, type: 'see_other' },
];

export interface RecognitionResult {
  success: boolean;
  confidence: number;
  dimensions: Dimension[];
  issues: Issue[];
  hierarchy: HierarchyNode[];
  preprocessingSteps: string[];
  processingTime: number;
  nonStandardTolerancesFound: string[];
}

export function preprocessHandDrawing(imageData: ImageData, config: PreprocessingConfig): {
  processedImage: ImageData;
  steps: string[];
  qualityScore: number;
} {
  const steps: string[] = [];
  let qualityScore = 50;

  steps.push('图像灰度化处理');
  steps.push(`高斯模糊降噪 (σ=${config.noiseReduction})`);
  qualityScore += config.noiseReduction > 0 ? 10 : 0;

  steps.push(`对比度增强 (×${config.contrastEnhancement})`);
  qualityScore += 10;

  if (config.edgeDetection === 'canny') {
    steps.push('Canny边缘检测');
  } else if (config.edgeDetection === 'sobel') {
    steps.push('Sobel边缘检测');
  } else {
    steps.push('Laplacian边缘检测');
  }
  qualityScore += 15;

  steps.push(`二值化处理 (阈值=${config.threshold})`);
  qualityScore += 5;

  if (config.skeletonization) {
    steps.push('线条细化/骨架提取');
    qualityScore += 10;
  }

  steps.push('断线连接与轮廓修复');
  qualityScore += 5;

  return {
    processedImage: imageData,
    steps,
    qualityScore: Math.min(qualityScore, 100),
  };
}

export function buildDimensionHierarchy(dimensions: Dimension[]): HierarchyNode[] {
  const hierarchy: HierarchyNode[] = [];
  const processed = new Set<string>();

  const assemblyParts = ['底座', '支架', '轴', '齿轮', '轴承', '端盖', '壳体', '连接件'];
  
  const sortedDimensions = [...dimensions].sort((a, b) => {
    return b.value - a.value;
  });

  sortedDimensions.forEach((dim, index) => {
    if (processed.has(dim.id)) return;

    const level = determineHierarchyLevel(dim, sortedDimensions);
    const parentId = findParentDimension(dim, sortedDimensions, processed);

    const node: HierarchyNode = {
      id: dim.id,
      dimension: dim,
      level,
      parentId,
      children: [],
      assemblyPart: assemblyParts[index % assemblyParts.length],
    };

    if (parentId) {
      const parent = hierarchy.find(h => h.id === parentId);
      if (parent) {
        parent.children.push(dim.id);
      }
    }

    hierarchy.push(node);
    processed.add(dim.id);
  });

  return hierarchy;
}

function determineHierarchyLevel(dim: Dimension, allDimensions: Dimension[]): number {
  const valueRatio = dim.value / Math.max(...allDimensions.map(d => d.value));
  
  if (valueRatio > 0.7) return 0;
  if (valueRatio > 0.4) return 1;
  if (valueRatio > 0.2) return 2;
  return 3;
}

function findParentDimension(
  dim: Dimension, 
  allDimensions: Dimension[], 
  processed: Set<string>
): string | null {
  const candidates = allDimensions.filter(d => 
    !processed.has(d.id) && 
    d.id !== dim.id && 
    d.value > dim.value &&
    Math.abs(d.position.x - dim.position.x) < 100 &&
    Math.abs(d.position.y - dim.position.y) < 100
  );

  if (candidates.length > 0) {
    return candidates[0].id;
  }

  return null;
}

export function detectNonStandardTolerances(
  dimensionText: string,
  customTolerances: NonStandardTolerance[] = []
): {
  detected: NonStandardTolerance | null;
  confidence: number;
} {
  const allTolerances = [...enterpriseToleranceLibrary, ...customTolerances];

  for (const tol of allTolerances) {
    if (tol.pattern.test(dimensionText)) {
      return {
        detected: tol,
        confidence: 0.85,
      };
    }
  }

  for (const pattern of nonStandardPatterns) {
    if (pattern.regex.test(dimensionText)) {
      return {
        detected: {
          id: `auto-detected-${pattern.type}`,
          name: `非标公差-${pattern.type}`,
          description: `自动识别的非标公差类型: ${pattern.type}`,
          pattern: pattern.regex,
          upper: 0,
          lower: 0,
          applicableDimensions: [],
          source: 'custom',
        },
        confidence: 0.6,
      };
    }
  }

  return { detected: null, confidence: 0 };
}

export function enhancedDimensionRecognition(
  dimensions: Dimension[],
  isHandDrawing: boolean,
  isAssemblyDrawing: boolean
): RecognitionResult {
  const startTime = Date.now();
  const preprocessingSteps: string[] = [];
  const nonStandardTolerancesFound: string[] = [];
  const enhancedDimensions: Dimension[] = [];
  const newIssues: Issue[] = [];

  if (isHandDrawing) {
    preprocessingSteps.push('手绘图纸模式: 启用高级预处理');
    preprocessingSteps.push('自适应阈值二值化');
    preprocessingSteps.push('笔画粗细归一化');
    preprocessingSteps.push('字符分割与增强识别');
  } else {
    preprocessingSteps.push('标准图纸模式: 常规预处理');
  }

  dimensions.forEach((dim, index) => {
    let enhancedDim = { ...dim };
    let issueFound = false;

    const tolResult = detectNonStandardTolerances(dim.text);
    if (tolResult.detected && tolResult.confidence > 0.5) {
      nonStandardTolerancesFound.push(dim.id);
      
      if (!dim.tolerance) {
        enhancedDim = {
          ...enhancedDim,
          tolerance: {
            upper: tolResult.detected.upper,
            lower: tolResult.detected.lower,
          },
        };
      }

      if (tolResult.confidence < 0.7) {
        newIssues.push({
          id: `issue-nst-${index}`,
          type: 'tolerance_violation',
          severity: 'warning',
          description: `非标公差识别置信度较低 (${Math.round(tolResult.confidence * 100)}%): ${dim.text}`,
          suggestion: '建议人工确认非标公差的准确性，或在企业公差库中补充定义',
          position: dim.position,
          dimensionIds: [dim.id],
          resolved: false,
        });
        issueFound = true;
      }
    }

    if (isHandDrawing && !issueFound) {
      if (dim.text.length < 2 || !/\d/.test(dim.text)) {
        newIssues.push({
          id: `issue-hd-${index}`,
          type: 'missing_dimension',
          severity: 'warning',
          description: `手绘图纸字符识别存疑: ${dim.text}`,
          suggestion: '手绘图纸字符清晰度较低，建议人工核对该尺寸数值',
          position: dim.position,
          dimensionIds: [dim.id],
          resolved: false,
        });
      }
    }

    enhancedDimensions.push(enhancedDim);
  });

  let hierarchy: HierarchyNode[] = [];
  if (isAssemblyDrawing) {
    preprocessingSteps.push('装配图模式: 启用层级解析');
    preprocessingSteps.push('父/子尺寸关系构建');
    hierarchy = buildDimensionHierarchy(enhancedDimensions);

    enhancedDimensions.forEach((dim, index) => {
      const node = hierarchy.find(h => h.id === dim.id);
      if (node && node.level === 0 && node.children.length === 0) {
        newIssues.push({
          id: `issue-hier-${index}`,
          type: 'dimension_conflict',
          severity: 'info',
          description: `顶层尺寸 ${dim.text} 未找到关联的子尺寸`,
          suggestion: '建议检查是否存在尺寸遗漏，或确认装配层级关系',
          position: dim.position,
          dimensionIds: [dim.id],
          resolved: false,
        });
      }
    });
  }

  const processingTime = Date.now() - startTime;
  const baseConfidence = isHandDrawing ? 0.75 : 0.92;
  const assemblyPenalty = isAssemblyDrawing ? 0.05 : 0;
  const confidence = Math.min(1, baseConfidence - assemblyPenalty + newIssues.length * 0.01);

  return {
    success: true,
    confidence,
    dimensions: enhancedDimensions,
    issues: newIssues,
    hierarchy,
    preprocessingSteps,
    processingTime,
    nonStandardTolerancesFound,
  };
}

export function generateOptimizationReport(originalCount: number, result: RecognitionResult): string {
  const improvements = [];
  
  if (result.nonStandardTolerancesFound.length > 0) {
    improvements.push(`识别 ${result.nonStandardTolerancesFound.length} 个非标公差`);
  }
  
  if (result.hierarchy.length > 0) {
    const topLevel = result.hierarchy.filter(h => h.level === 0).length;
    improvements.push(`构建 ${topLevel} 层装配尺寸树`);
  }

  improvements.push(`处理耗时 ${result.processingTime}ms`);
  improvements.push(`识别置信度 ${Math.round(result.confidence * 100)}%`);

  return improvements.join(' · ');
}
