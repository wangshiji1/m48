import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, Eye, Clock, CheckCircle, AlertTriangle, FileIcon, Zap, Brain, Layers } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { createMockTask, formatFileSize, formatDate, getStatusText, getStatusColor, simulateProcessing } from '../services/mockService';
import type { Task } from '../types';

export function Home() {
  const navigate = useNavigate();
  const { tasks, addTask, updateTask, setCurrentTask, setDrawingData, setDimensions, setReport, loadTasks } = useAppStore();
  const [isDragging, setIsDragging] = useState(false);
  const [processingTask, setProcessingTask] = useState<Task | null>(null);
  const [processingStage, setProcessingStage] = useState('');
  const [processingProgress, setProcessingProgress] = useState(0);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleFileUpload = useCallback(async (file: File) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (extension !== 'dwg' && extension !== 'pdf') {
      alert('仅支持 DWG 和 PDF 格式的图纸文件');
      return;
    }

    const newTask = createMockTask(
      file.name,
      extension as 'dwg' | 'pdf',
      file.size
    );

    addTask(newTask);
    setProcessingTask(newTask);
    setCurrentTask(newTask);

    updateTask(newTask.id, { status: 'parsing', progress: 0 });

    const result = await simulateProcessing(newTask.id, (stage, progress) => {
      setProcessingStage(stage);
      setProcessingProgress(progress);
      updateTask(newTask.id, { progress });
    });

    setDrawingData(result.drawing);
    setDimensions(result.dimensions);
    setReport(result.report);

    updateTask(newTask.id, { status: 'completed', progress: 100 });

    setTimeout(() => {
      setProcessingTask(null);
      navigate(`/report/${newTask.id}`);
    }, 500);
  }, [addTask, updateTask, setCurrentTask, setDrawingData, setDimensions, setReport, navigate]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  }, [handleFileUpload]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
  }, [handleFileUpload]);

  const handleViewTask = (task: Task) => {
    setCurrentTask(task);
    if (task.status === 'completed') {
      navigate(`/report/${task.id}`);
    } else {
      navigate(`/analysis/${task.id}`);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="card p-8 bg-gradient-to-r from-primary-900 to-primary-700 text-white">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">智能图纸校核系统</h1>
            <p className="text-primary-200 text-lg">基于大模型与 CV 技术，自动解析工程图纸，智能识别尺寸与标注，快速完成合规性校核</p>
          </div>
          <div className="flex gap-8">
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-white/10 rounded-xl mb-2 mx-auto">
                <Zap className="w-8 h-8 text-accent-400" />
              </div>
              <p className="text-2xl font-bold">80%</p>
              <p className="text-sm text-primary-200">效率提升</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-white/10 rounded-xl mb-2 mx-auto">
                <Brain className="w-8 h-8 text-accent-400" />
              </div>
              <p className="text-2xl font-bold">95%+</p>
              <p className="text-sm text-primary-200">识别精度</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-white/10 rounded-xl mb-2 mx-auto">
                <Layers className="w-8 h-8 text-accent-400" />
              </div>
              <p className="text-2xl font-bold">5</p>
              <p className="text-sm text-primary-200">核心模块</p>
            </div>
          </div>
        </div>
      </div>

      {processingTask ? (
        <div className="card p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <FileIcon className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">{processingTask.name}</h3>
              <p className="text-gray-500 text-sm">{formatFileSize(processingTask.fileSize)}</p>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">{processingStage}</span>
              <span className="font-medium text-primary-600">{processingProgress}%</span>
            </div>
            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-300"
                style={{ width: `${processingProgress}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2 mt-6">
            {['图纸解析', '尺寸抽取', '语义识别', '合规校核', '报告生成'].map((step, index) => (
              <div
                key={step}
                className={`p-3 rounded-lg text-center text-sm ${
                  processingProgress > index * 20
                    ? 'bg-accent-100 text-accent-700'
                    : 'bg-gray-50 text-gray-400'
                }`}
              >
                {step}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`card p-12 border-2 border-dashed transition-all duration-300 cursor-pointer ${
            isDragging
              ? 'border-primary-500 bg-primary-50'
              : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
          }`}
        >
          <input
            type="file"
            accept=".dwg,.pdf"
            onChange={handleFileInput}
            className="hidden"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <div className="flex flex-col items-center text-center">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 transition-colors ${
                isDragging ? 'bg-primary-100' : 'bg-gray-100'
              }`}>
                <Upload className={`w-10 h-10 ${isDragging ? 'text-primary-600' : 'text-gray-400'}`} />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                拖拽图纸文件到此处
              </h3>
              <p className="text-gray-500 mb-4">
                或点击选择文件，支持 DWG、PDF 格式
              </p>
              <div className="flex gap-4">
                <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                  .dwg
                </span>
                <span className="px-4 py-2 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                  .pdf
                </span>
              </div>
            </div>
          </label>
        </div>
      )}

      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-800">最近任务</h3>
          <button
            onClick={() => navigate('/tasks')}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            查看全部 →
          </button>
        </div>

        {tasks.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无校核任务，上传图纸开始使用</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.slice(0, 5).map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer group"
                onClick={() => handleViewTask(task)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-lg border border-gray-200 flex items-center justify-center">
                    {task.fileType === 'dwg' ? (
                      <FileIcon className="w-5 h-5 text-blue-500" />
                    ) : (
                      <FileIcon className="w-5 h-5 text-red-500" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{task.name}</p>
                    <p className="text-sm text-gray-500">
                      {formatFileSize(task.fileSize)} · {formatDate(task.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {task.status === 'completed' && (
                    <div className="text-right">
                      <p className="text-sm text-gray-500">合规评分</p>
                      <p className="font-bold text-accent-600">72 分</p>
                    </div>
                  )}
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                    {getStatusText(task.status)}
                  </span>
                  <button className="p-2 text-gray-400 group-hover:text-primary-600 transition-colors">
                    <Eye className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
