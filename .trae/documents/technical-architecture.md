# 图纸校核系统 技术架构文档

## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层 (Frontend)"
        A["React 应用"]
        A1["页面组件"]
        A2["状态管理 (Zustand)"]
        A3["图纸渲染 (Canvas/PDF.js)"]
        A4["图表可视化 (Recharts)"]
    end
    
    subgraph "核心处理模块"
        B["图纸解析模块"]
        C["尺寸抽取模块"]
        D["语义识别模块"]
        E["合规校核模块"]
        F["报告生成模块"]
    end
    
    subgraph "模拟数据层"
        G["Mock 数据服务"]
        H["本地存储 (LocalStorage)"]
    end
    
    subgraph "外部服务"
        I["大语言模型 API"]
        J["CV 视觉识别服务"]
    end
    
    A --> A1 & A2 & A3 & A4
    A1 --> B & C & D & E & F
    B & C & D --> G
    E & F --> G
    G --> H
    D --> I
    C --> J
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **样式方案**：TailwindCSS@3 + 自定义主题
- **状态管理**：Zustand（轻量级状态管理）
- **路由管理**：React Router v6
- **图纸渲染**：PDF.js（PDF 渲染）+ Canvas API
- **图表可视化**：Recharts（数据可视化）
- **UI 组件库**：Headless UI + Heroicons
- **后端**：前端 Mock 模拟服务（演示用）
- **数据存储**：LocalStorage（任务持久化）

## 3. 路由定义

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 首页 | 快速上传、任务列表 |
| `/upload` | 图纸上传 | 文件上传、格式校验 |
| `/analysis/:id` | 图纸解析 | 图纸预览、尺寸识别结果 |
| `/report/:id` | 校核报告 | 问题总览、详情、导出 |
| `/tasks` | 任务管理 | 历史任务列表、批量操作 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    TASK ||--o{ DRAWING : contains
    TASK ||--o{ DIMENSION : has
    TASK ||--o{ ISSUE : has
    TASK ||--|| REPORT : generates
    
    TASK {
        string id PK
        string name
        string status
        string fileType
        number fileSize
        datetime createdAt
        datetime updatedAt
    }
    
    DRAWING {
        string id PK
        string taskId FK
        number width
        number height
        json layers
        json metadata
    }
    
    DIMENSION {
        string id PK
        string taskId FK
        string type
        number value
        string tolerance
        json position
        string text
    }
    
    ISSUE {
        string id PK
        string taskId FK
        string type
        string severity
        string description
        string suggestion
        json position
        boolean resolved
    }
    
    REPORT {
        string id PK
        string taskId FK
        json summary
        json issues
        datetime generatedAt
    }
```

### 4.2 TypeScript 类型定义

```typescript
// 任务类型
interface Task {
  id: string;
  name: string;
  status: 'pending' | 'uploading' | 'parsing' | 'analyzing' | 'completed' | 'error';
  fileType: 'dwg' | 'pdf';
  fileSize: number;
  createdAt: Date;
  updatedAt: Date;
  progress: number;
}

// 尺寸类型
interface Dimension {
  id: string;
  type: 'linear' | 'angular' | 'radial' | 'diameter';
  value: number;
  unit: string;
  tolerance?: {
    upper: number;
    lower: number;
  };
  position: { x: number; y: number; width: number; height: number };
  text: string;
}

// 问题类型
interface Issue {
  id: string;
  type: 'dimension_conflict' | 'tolerance_violation' | 'missing_dimension' | 'inconsistent_annotation';
  severity: 'critical' | 'warning' | 'info';
  description: string;
  suggestion: string;
  position: { x: number; y: number };
  dimensionIds: string[];
  resolved: boolean;
}

// 报告类型
interface Report {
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
```

## 5. 核心模块说明

### 5.1 图纸解析模块
- 支持 PDF 文件解析与渲染（PDF.js）
- DWG 文件转换与预览（模拟实现）
- 图层管理与切换
- 缩放、平移、旋转操作

### 5.2 尺寸抽取模块
- 尺寸线识别算法（模拟）
- 公差值提取
- 形位公差识别
- 标注文本 OCR（模拟）

### 5.3 语义识别模块
- 技术要求文本提取
- 符号识别与分类
- 标注语义理解
- 大模型辅助分析

### 5.4 合规校核模块
- 尺寸冲突检测
- 公差违规校验
- 规范比对（GB/ISO 标准）
- 完整性检查

### 5.5 报告生成模块
- 问题统计与分析
- 整改建议生成
- PDF/Excel 导出（前端模拟）
- 报告模板管理

## 6. 状态管理结构

```typescript
// Zustand Store
interface AppState {
  // 任务管理
  tasks: Task[];
  currentTask: Task | null;
  
  // 图纸状态
  drawingData: Drawing | null;
  zoom: number;
  pan: { x: number; y: number };
  
  // 识别结果
  dimensions: Dimension[];
  
  // 校核结果
  report: Report | null;
  selectedIssue: Issue | null;
  
  // UI 状态
  loading: boolean;
  activeTab: string;
  
  // Actions
  uploadFile: (file: File) => Promise<void>;
  startAnalysis: (taskId: string) => Promise<void>;
  selectIssue: (issue: Issue) => void;
  exportReport: (format: 'pdf' | 'excel') => void;
}
```
