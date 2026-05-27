import type { Dimension, Issue } from '@/types';

export interface VersionInfo {
  id: string;
  version: string;
  date: string;
  author: string;
  description: string;
  dimensions: Dimension[];
}

export interface DimensionChange {
  dimensionId: string;
  dimensionText: string;
  type: 'added' | 'removed' | 'modified';
  oldValue?: number;
  newValue?: number;
  oldText?: string;
  newText?: string;
  oldTolerance?: { upper: number; lower: number };
  newTolerance?: { upper: number; lower: number };
  position: { x: number; y: number };
}

export interface CompareResult {
  versionA: VersionInfo;
  versionB: VersionInfo;
  totalChanges: number;
  addedDimensions: DimensionChange[];
  removedDimensions: DimensionChange[];
  modifiedDimensions: DimensionChange[];
  unchangedDimensions: Dimension[];
  summary: {
    addedCount: number;
    removedCount: number;
    modifiedCount: number;
    unchangedCount: number;
  };
}

const generateMockVersions = (): VersionInfo[] => [
  {
    id: 'v1',
    version: '1.0',
    date: '2024-01-15',
    author: '张三',
    description: '初始设计版本',
    dimensions: [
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
        id: 'dim-005',
        type: 'angular',
        value: 45,
        unit: '°',
        tolerance: { upper: 0.5, lower: -0.5 },
        position: { x: 500, y: 500, width: 100, height: 30 },
        text: '45° ±0.5°',
      },
    ],
  },
  {
    id: 'v2',
    version: '1.1',
    date: '2024-02-20',
    author: '李四',
    description: '修改孔轴配合公差，增加定位尺寸',
    dimensions: [
      {
        id: 'dim-001',
        type: 'linear',
        value: 1200,
        unit: 'mm',
        tolerance: { upper: 0.8, lower: -0.3 },
        position: { x: 150, y: 200, width: 200, height: 30 },
        text: '1200 +0.8/-0.3',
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
        tolerance: { upper: 0.02, lower: -0.03 },
        position: { x: 600, y: 150, width: 100, height: 30 },
        text: 'Φ50 H7',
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
        value: 350,
        unit: 'mm',
        tolerance: { upper: 0.2, lower: -0.2 },
        position: { x: 700, y: 400, width: 120, height: 30 },
        text: '350 ±0.2',
      },
    ],
  },
  {
    id: 'v3',
    version: '2.0',
    date: '2024-03-10',
    author: '王五',
    description: '重大设计变更，调整整体尺寸',
    dimensions: [
      {
        id: 'dim-001',
        type: 'linear',
        value: 1500,
        unit: 'mm',
        tolerance: { upper: 1.0, lower: -0.5 },
        position: { x: 150, y: 200, width: 200, height: 30 },
        text: '1500 +1.0/-0.5',
      },
      {
        id: 'dim-002',
        type: 'linear',
        value: 900,
        unit: 'mm',
        tolerance: { upper: 0.5, lower: -0.2 },
        position: { x: 400, y: 350, width: 150, height: 30 },
        text: '900 ±0.5',
      },
      {
        id: 'dim-003',
        type: 'diameter',
        value: 50,
        unit: 'mm',
        tolerance: { upper: 0.02, lower: -0.03 },
        position: { x: 600, y: 150, width: 100, height: 30 },
        text: 'Φ50 H7',
      },
      {
        id: 'dim-004',
        type: 'radial',
        value: 30,
        unit: 'mm',
        position: { x: 280, y: 450, width: 80, height: 30 },
        text: 'R30',
      },
      {
        id: 'dim-005',
        type: 'angular',
        value: 60,
        unit: '°',
        tolerance: { upper: 1.0, lower: -1.0 },
        position: { x: 500, y: 500, width: 100, height: 30 },
        text: '60° ±1°',
      },
      {
        id: 'dim-006',
        type: 'linear',
        value: 400,
        unit: 'mm',
        tolerance: { upper: 0.3, lower: -0.3 },
        position: { x: 700, y: 400, width: 120, height: 30 },
        text: '400 ±0.3',
      },
      {
        id: 'dim-007',
        type: 'diameter',
        value: 30,
        unit: 'mm',
        position: { x: 850, y: 250, width: 90, height: 30 },
        text: 'Φ30',
      },
    ],
  },
];

export const mockVersions = generateMockVersions();

export function compareVersions(
  versionA: VersionInfo,
  versionB: VersionInfo
): CompareResult {
  const addedDimensions: DimensionChange[] = [];
  const removedDimensions: DimensionChange[] = [];
  const modifiedDimensions: DimensionChange[] = [];
  const unchangedDimensions: Dimension[] = [];

  const dimsA = new Map(versionA.dimensions.map(d => [d.id, d]));
  const dimsB = new Map(versionB.dimensions.map(d => [d.id, d]));

  versionB.dimensions.forEach((dimB) => {
    const dimA = dimsA.get(dimB.id);
    
    if (!dimA) {
      addedDimensions.push({
        dimensionId: dimB.id,
        dimensionText: dimB.text,
        type: 'added',
        newValue: dimB.value,
        newText: dimB.text,
        newTolerance: dimB.tolerance,
        position: dimB.position,
      });
    } else {
      const isValueChanged = dimA.value !== dimB.value;
      const isTextChanged = dimA.text !== dimB.text;
      const isToleranceChanged = 
        (dimA.tolerance?.upper !== dimB.tolerance?.upper) ||
        (dimA.tolerance?.lower !== dimB.tolerance?.lower);

      if (isValueChanged || isTextChanged || isToleranceChanged) {
        modifiedDimensions.push({
          dimensionId: dimB.id,
          dimensionText: dimB.text,
          type: 'modified',
          oldValue: dimA.value,
          newValue: dimB.value,
          oldText: dimA.text,
          newText: dimB.text,
          oldTolerance: dimA.tolerance,
          newTolerance: dimB.tolerance,
          position: dimB.position,
        });
      } else {
        unchangedDimensions.push(dimB);
      }
    }
  });

  versionA.dimensions.forEach((dimA) => {
    if (!dimsB.has(dimA.id)) {
      removedDimensions.push({
        dimensionId: dimA.id,
        dimensionText: dimA.text,
        type: 'removed',
        oldValue: dimA.value,
        oldText: dimA.text,
        oldTolerance: dimA.tolerance,
        position: dimA.position,
      });
    }
  });

  return {
    versionA,
    versionB,
    totalChanges: addedDimensions.length + removedDimensions.length + modifiedDimensions.length,
    addedDimensions,
    removedDimensions,
    modifiedDimensions,
    unchangedDimensions,
    summary: {
      addedCount: addedDimensions.length,
      removedCount: removedDimensions.length,
      modifiedCount: modifiedDimensions.length,
      unchangedCount: unchangedDimensions.length,
    },
  };
}

export function getVersionById(id: string): VersionInfo | undefined {
  return mockVersions.find(v => v.id === id);
}

export function generateChangeSummary(result: CompareResult): string {
  const parts: string[] = [];
  
  if (result.summary.addedCount > 0) {
    parts.push(`新增 ${result.summary.addedCount} 个尺寸`);
  }
  if (result.summary.removedCount > 0) {
    parts.push(`删除 ${result.summary.removedCount} 个尺寸`);
  }
  if (result.summary.modifiedCount > 0) {
    parts.push(`修改 ${result.summary.modifiedCount} 个尺寸`);
  }
  
  return parts.length > 0 ? parts.join('，') : '无变更';
}

export function formatChangeDescription(change: DimensionChange): string {
  if (change.type === 'added') {
    return `新增尺寸: ${change.newText}`;
  }
  if (change.type === 'removed') {
    return `删除尺寸: ${change.oldText}`;
  }
  
  const changes: string[] = [];
  if (change.oldValue !== change.newValue) {
    changes.push(`数值: ${change.oldValue} → ${change.newValue}`);
  }
  if (change.oldTolerance && change.newTolerance) {
    if (change.oldTolerance.upper !== change.newTolerance.upper || 
        change.oldTolerance.lower !== change.newTolerance.lower) {
      changes.push(`公差: +${change.oldTolerance.upper}/${change.oldTolerance.lower} → +${change.newTolerance.upper}/${change.newTolerance.lower}`);
    }
  }
  if (change.oldText !== change.newText) {
    changes.push(`标注: ${change.oldText} → ${change.newText}`);
  }
  
  return changes.join('，');
}
