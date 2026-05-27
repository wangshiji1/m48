export type TaskStatus = 'pending' | 'uploading' | 'parsing' | 'analyzing' | 'completed' | 'error';

export type FileType = 'dwg' | 'pdf';

export type DimensionType = 'linear' | 'angular' | 'radial' | 'diameter';

export type IssueType = 'dimension_conflict' | 'tolerance_violation' | 'missing_dimension' | 'inconsistent_annotation';

export type Severity = 'critical' | 'warning' | 'info';

export interface Task {
  id: string;
  name: string;
  status: TaskStatus;
  fileType: FileType;
  fileSize: number;
  createdAt: Date;
  updatedAt: Date;
  progress: number;
}

export interface Dimension {
  id: string;
  type: DimensionType;
  value: number;
  unit: string;
  tolerance?: {
    upper: number;
    lower: number;
  };
  position: { x: number; y: number; width: number; height: number };
  text: string;
}

export interface Issue {
  id: string;
  type: IssueType;
  severity: Severity;
  description: string;
  suggestion: string;
  position: { x: number; y: number };
  dimensionIds: string[];
  resolved: boolean;
}

export interface Report {
  taskId: string;
  summary: {
    totalDimensions: number;
    totalIssues: number;
    criticalIssues: number;
    warningIssues: number;
    infoIssues: number;
    complianceScore: number;
  };
  issues: Issue[];
  dimensions: Dimension[];
  generatedAt: Date;
}

export interface Drawing {
  id: string;
  taskId: string;
  width: number;
  height: number;
  layers: Layer[];
  metadata: Record<string, unknown>;
}

export interface Layer {
  id: string;
  name: string;
  visible: boolean;
  color: string;
}
