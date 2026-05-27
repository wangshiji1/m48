import { create } from 'zustand';
import type { Task, Dimension, Issue, Report, Drawing } from '@/types';
import type { RecognitionResult, HierarchyNode, NonStandardTolerance, PreprocessingConfig } from '../services/enhancedRecognitionService';
import { defaultPreprocessingConfig, enterpriseToleranceLibrary } from '../services/enhancedRecognitionService';

interface AppState {
  tasks: Task[];
  currentTask: Task | null;
  drawingData: Drawing | null;
  dimensions: Dimension[];
  report: Report | null;
  selectedIssue: Issue | null;
  zoom: number;
  pan: { x: number; y: number };
  loading: boolean;
  activeTab: string;

  isHandDrawing: boolean;
  isAssemblyDrawing: boolean;
  recognitionResult: RecognitionResult | null;
  dimensionHierarchy: HierarchyNode[];
  customTolerances: NonStandardTolerance[];
  preprocessingConfig: PreprocessingConfig;
  selectedHierarchyNode: HierarchyNode | null;

  setCurrentTask: (task: Task | null) => void;
  setDrawingData: (data: Drawing | null) => void;
  setDimensions: (dimensions: Dimension[]) => void;
  setReport: (report: Report | null) => void;
  setSelectedIssue: (issue: Issue | null) => void;
  setZoom: (zoom: number) => void;
  setPan: (pan: { x: number; y: number }) => void;
  setLoading: (loading: boolean) => void;
  setActiveTab: (tab: string) => void;
  addTask: (task: Task) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  loadTasks: () => void;
  getTaskById: (taskId: string) => Task | undefined;

  setIsHandDrawing: (value: boolean) => void;
  setIsAssemblyDrawing: (value: boolean) => void;
  setRecognitionResult: (result: RecognitionResult | null) => void;
  setDimensionHierarchy: (hierarchy: HierarchyNode[]) => void;
  setSelectedHierarchyNode: (node: HierarchyNode | null) => void;
  addCustomTolerance: (tol: NonStandardTolerance) => void;
  removeCustomTolerance: (id: string) => void;
  updatePreprocessingConfig: (config: Partial<PreprocessingConfig>) => void;
}

const loadTasksFromStorage = (): Task[] => {
  try {
    const stored = localStorage.getItem('drawing-tasks');
    if (stored) {
      const tasks = JSON.parse(stored);
      return tasks.map((t: Task) => ({
        ...t,
        createdAt: new Date(t.createdAt),
        updatedAt: new Date(t.updatedAt),
      }));
    }
  } catch (e) {
    console.error('Failed to load tasks:', e);
  }
  return [];
};

const saveTasksToStorage = (tasks: Task[]) => {
  try {
    localStorage.setItem('drawing-tasks', JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save tasks:', e);
  }
};

export const useAppStore = create<AppState>((set, get) => ({
  tasks: [],
  currentTask: null,
  drawingData: null,
  dimensions: [],
  report: null,
  selectedIssue: null,
  zoom: 1,
  pan: { x: 0, y: 0 },
  loading: false,
  activeTab: 'overview',

  isHandDrawing: false,
  isAssemblyDrawing: false,
  recognitionResult: null,
  dimensionHierarchy: [],
  customTolerances: [],
  preprocessingConfig: { ...defaultPreprocessingConfig },
  selectedHierarchyNode: null,

  setCurrentTask: (task) => set({ currentTask: task }),
  setDrawingData: (data) => set({ drawingData: data }),
  setDimensions: (dimensions) => set({ dimensions }),
  setReport: (report) => set({ report }),
  setSelectedIssue: (issue) => set({ selectedIssue: issue }),
  setZoom: (zoom) => set({ zoom }),
  setPan: (pan) => set({ pan }),
  setLoading: (loading) => set({ loading }),
  setActiveTab: (tab) => set({ activeTab: tab }),

  addTask: (task) =>
    set((state) => {
      const newTasks = [task, ...state.tasks];
      saveTasksToStorage(newTasks);
      return { tasks: newTasks };
    }),

  updateTask: (taskId, updates) =>
    set((state) => {
      const newTasks = state.tasks.map((t) =>
        t.id === taskId ? { ...t, ...updates, updatedAt: new Date() } : t
      );
      saveTasksToStorage(newTasks);
      return { tasks: newTasks };
    }),

  loadTasks: () => {
    const tasks = loadTasksFromStorage();
    set({ tasks });
  },

  getTaskById: (taskId) => {
    return get().tasks.find((t) => t.id === taskId);
  },

  setIsHandDrawing: (value) => set({ isHandDrawing: value }),
  setIsAssemblyDrawing: (value) => set({ isAssemblyDrawing: value }),
  setRecognitionResult: (result) => set({ recognitionResult: result }),
  setDimensionHierarchy: (hierarchy) => set({ dimensionHierarchy: hierarchy }),
  setSelectedHierarchyNode: (node) => set({ selectedHierarchyNode: node }),

  addCustomTolerance: (tol) =>
    set((state) => ({
      customTolerances: [...state.customTolerances, tol],
    })),

  removeCustomTolerance: (id) =>
    set((state) => ({
      customTolerances: state.customTolerances.filter((t) => t.id !== id),
    })),

  updatePreprocessingConfig: (config) =>
    set((state) => ({
      preprocessingConfig: { ...state.preprocessingConfig, ...config },
    })),
}));
