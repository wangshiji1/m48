import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ZoomIn, ZoomOut, Move, Eye, EyeOff, RotateCcw, ChevronRight, FileText, Ruler, Target, ArrowRight,
  Sparkles, Layers as LayersIcon, Settings2, GitBranch, AlertCircle, CheckCircle2, RefreshCw
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { mockDimensions, mockDrawing, mockLayers, formatDate, formatFileSize } from '../services/mockService';
import { enhancedDimensionRecognition, enterpriseToleranceLibrary } from '../services/enhancedRecognitionService';
import type { Dimension } from '../types';
import type { HierarchyNode } from '../services/enhancedRecognitionService';

export function Analysis() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    getTaskById, currentTask, dimensions, setDimensions, setActiveTab,
    isHandDrawing, setIsHandDrawing,
    isAssemblyDrawing, setIsAssemblyDrawing,
    recognitionResult, setRecognitionResult,
    dimensionHierarchy, setDimensionHierarchy,
    selectedHierarchyNode, setSelectedHierarchyNode,
    preprocessingConfig, updatePreprocessingConfig,
    loading, setLoading,
  } = useAppStore();
  
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [selectedDimension, setSelectedDimension] = useState<Dimension | null>(null);
  const [layers, setLayers] = useState(mockLayers);
  const [hoveredDimension, setHoveredDimension] = useState<string | null>(null);
  const [showPreprocessingPanel, setShowPreprocessingPanel] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  const task = id ? getTaskById(id) : currentTask;

  useEffect(() => {
    if (task) {
      setDimensions(mockDimensions);
    }
  }, [task, setDimensions]);

  const runEnhancedRecognition = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const result = enhancedDimensionRecognition(
      mockDimensions,
      isHandDrawing,
      isAssemblyDrawing
    );
    
    setRecognitionResult(result);
    setDimensions(result.dimensions);
    setDimensionHierarchy(result.hierarchy);
    setLoading(false);
  };

  const handleZoomIn = () => setZoom((z) => Math.min(z * 1.2, 3));
  const handleZoomOut = () => setZoom((z) => Math.max(z / 1.2, 0.3));
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const toggleLayer = (layerId: string) => {
    setLayers((prev) =>
      prev.map((l) => (l.id === layerId ? { ...l, visible: !l.visible } : l))
    );
  };

  const handleMouseDown = () => setIsPanning(true);
  const handleMouseUp = () => setIsPanning(false);
  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan((prev) => ({
        x: prev.x + e.movementX,
        y: prev.y + e.movementY,
      }));
    }
  };

  const getDimensionTypeText = (type: Dimension['type']) => {
    const typeMap: Record<Dimension['type'], string> = {
      linear: '线性尺寸',
      angular: '角度尺寸',
      radial: '半径尺寸',
      diameter: '直径尺寸',
    };
    return typeMap[type];
  };

  const renderHierarchyTree = (nodes: HierarchyNode[], level: number = 0) => {
    const topLevel = nodes.filter(n => n.level === level);
    
    return topLevel.map((node) => (
      <div key={node.id} className="mb-1">
        <div
          className={`p-2 rounded cursor-pointer transition-all text-sm ${
            selectedHierarchyNode?.id === node.id
              ? 'bg-accent-100 border border-accent-500'
              : 'hover:bg-gray-100'
          }`}
          style={{ marginLeft: `${level * 16}px` }}
          onClick={() => {
            setSelectedHierarchyNode(node);
            const dim = dimensions.find(d => d.id === node.id);
            if (dim) setSelectedDimension(dim);
          }}
          onMouseEnter={() => setHoveredDimension(node.id)}
          onMouseLeave={() => setHoveredDimension(null)}
        >
          <div className="flex items-center gap-2">
            <GitBranch className="w-3 h-3 text-gray-400" />
            <span className="font-mono text-xs">{node.dimension.text}</span>
            {node.children.length > 0 && (
              <span className="text-xs text-gray-400">({node.children.length})</span>
            )}
          </div>
          {node.assemblyPart && (
            <span className="text-xs text-primary-500">{node.assemblyPart}</span>
          )}
        </div>
        {node.children.length > 0 && level < 3 && (
          <div className="ml-4">
            {renderHierarchyTree(nodes, level + 1)}
          </div>
        )}
      </div>
    ));
  };

  if (!task) {
    return (
      <div className="card p-12 text-center">
        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">未找到任务信息</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 btn-primary"
        >
          返回首页
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">{task.name}</h2>
            <p className="text-sm text-gray-500">
              {formatFileSize(task.fileSize)} · 创建于 {formatDate(task.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setActiveTab('overview');
              navigate(`/report/${task.id}`);
            }}
            className="btn-primary flex items-center gap-2"
          >
            查看校核报告
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="card p-4 bg-gradient-to-r from-accent-50 to-primary-50 border-accent-200">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isHandDrawing}
                onChange={(e) => setIsHandDrawing(e.target.checked)}
                className="w-4 h-4 text-accent-600 rounded"
              />
              <span className="text-sm font-medium text-gray-700">手绘扫描图纸</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isAssemblyDrawing}
                onChange={(e) => setIsAssemblyDrawing(e.target.checked)}
                className="w-4 h-4 text-accent-600 rounded"
              />
              <span className="text-sm font-medium text-gray-700">复杂装配图</span>
            </label>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowPreprocessingPanel(!showPreprocessingPanel)}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              <Settings2 className="w-4 h-4" />
              预处理设置
            </button>
            <button
              onClick={runEnhancedRecognition}
              disabled={loading}
              className="btn-primary flex items-center gap-2 text-sm"
            >
              <Sparkles className="w-4 h-4" />
              {loading ? '识别中...' : '增强识别'}
            </button>
          </div>
        </div>

        {showPreprocessingPanel && (
          <div className="mt-4 pt-4 border-t border-accent-200 grid grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">噪声消除</label>
              <input
                type="range"
                min="0"
                max="10"
                value={preprocessingConfig.noiseReduction}
                onChange={(e) => updatePreprocessingConfig({ noiseReduction: Number(e.target.value) })}
                className="w-full"
              />
              <span className="text-xs text-gray-500">σ = {preprocessingConfig.noiseReduction}</span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">对比度增强</label>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.1"
                value={preprocessingConfig.contrastEnhancement}
                onChange={(e) => updatePreprocessingConfig({ contrastEnhancement: Number(e.target.value) })}
                className="w-full"
              />
              <span className="text-xs text-gray-500">× {preprocessingConfig.contrastEnhancement}</span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">边缘检测</label>
              <select
                value={preprocessingConfig.edgeDetection}
                onChange={(e) => updatePreprocessingConfig({ edgeDetection: e.target.value as 'canny' | 'sobel' | 'laplacian' })}
                className="w-full px-2 py-1 text-sm border rounded"
              >
                <option value="canny">Canny</option>
                <option value="sobel">Sobel</option>
                <option value="laplacian">Laplacian</option>
              </select>
            </div>
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={preprocessingConfig.skeletonization}
                  onChange={(e) => updatePreprocessingConfig({ skeletonization: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium text-gray-600">线条细化</span>
              </label>
            </div>
          </div>
        )}

        {recognitionResult && (
          <div className="mt-4 pt-4 border-t border-accent-200">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-accent-600" />
                <span className="text-sm">识别置信度: <strong>{Math.round(recognitionResult.confidence * 100)}%</strong></span>
              </div>
              {recognitionResult.nonStandardTolerancesFound.length > 0 && (
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-status-warning" />
                  <span className="text-sm">非标公差: <strong>{recognitionResult.nonStandardTolerancesFound.length} 个</strong></span>
                </div>
              )}
              <div className="text-sm text-gray-500">
                处理耗时: {recognitionResult.processingTime}ms
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {recognitionResult.preprocessingSteps.map((step, idx) => (
                <span
                  key={idx}
                  className="px-2 py-1 bg-white text-xs text-gray-600 rounded border"
                >
                  {step}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-7">
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center gap-2">
                <Ruler className="w-5 h-5 text-primary-600" />
                <span className="font-medium text-gray-700">图纸预览</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleZoomOut}
                  className="p-2 hover:bg-gray-200 rounded transition-colors"
                  title="缩小"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="px-3 py-1 bg-white border border-gray-200 rounded text-sm font-medium">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  onClick={handleZoomIn}
                  className="p-2 hover:bg-gray-200 rounded transition-colors"
                  title="放大"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={handleReset}
                  className="p-2 hover:bg-gray-200 rounded transition-colors ml-2"
                  title="重置视图"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <div className="w-px h-6 bg-gray-300 mx-2"></div>
                <button
                  className={`p-2 rounded transition-colors ${
                    isPanning ? 'bg-primary-100 text-primary-600' : 'hover:bg-gray-200'
                  }`}
                  title="平移"
                >
                  <Move className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={canvasRef}
              className="relative h-[550px] bg-gray-100 overflow-hidden cursor-move"
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseUp}
            >
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
              >
                <div
                  className="relative bg-white border-2 border-gray-300 shadow-lg"
                  style={{
                    width: mockDrawing.width * 0.6,
                    height: mockDrawing.height * 0.6,
                  }}
                >
                  <div className="absolute inset-0 p-4">
                    <div className="w-full h-full border border-gray-200 relative overflow-hidden">
                      <svg className="absolute inset-0 w-full h-full">
                        <defs>
                          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#f0f0f0" strokeWidth="0.5" />
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid)" />

                        <rect x="50" y="50" width="400" height="300" fill="none" stroke="#333" strokeWidth="2" />
                        <circle cx="250" cy="200" r="30" fill="none" stroke="#333" strokeWidth="2" />
                        <line x1="250" y1="50" x2="250" y2="350" stroke="#cc0000" strokeWidth="1" strokeDasharray="5,5" />
                        <line x1="50" y1="200" x2="450" y2="200" stroke="#cc0000" strokeWidth="1" strokeDasharray="5,5" />
                        <rect x="100" y="100" width="80" height="60" fill="none" stroke="#333" strokeWidth="1.5" />
                        <circle cx="380" cy="120" r="15" fill="none" stroke="#333" strokeWidth="1.5" />
                        <path d="M 50 350 Q 150 300 250 350 T 450 350" fill="none" stroke="#333" strokeWidth="1.5" />

                        {layers.find((l) => l.id === 'layer-002')?.visible && (
                          <>
                            {dimensions.map((dim) => (
                              <g key={dim.id}>
                                <line
                                  x1={dim.position.x / 2}
                                  y1={dim.position.y / 2}
                                  x2={dim.position.x / 2 + dim.position.width / 2}
                                  y2={dim.position.y / 2}
                                  stroke={hoveredDimension === dim.id ? '#0c8ee7' : '#0066cc'}
                                  strokeWidth={hoveredDimension === dim.id ? 2.5 : 1.5}
                                  className="cursor-pointer transition-all"
                                  onClick={() => setSelectedDimension(dim)}
                                  onMouseEnter={() => setHoveredDimension(dim.id)}
                                  onMouseLeave={() => setHoveredDimension(null)}
                                />
                                <text
                                  x={dim.position.x / 2 + dim.position.width / 4}
                                  y={dim.position.y / 2 - 5}
                                  fill={hoveredDimension === dim.id ? '#0c8ee7' : '#0066cc'}
                                  fontSize="10"
                                  className="pointer-events-none"
                                >
                                  {dim.text}
                                </text>
                                {recognitionResult?.nonStandardTolerancesFound.includes(dim.id) && (
                                  <circle
                                    cx={dim.position.x / 2 + dim.position.width / 2}
                                    cy={dim.position.y / 2 - 15}
                                    r="5"
                                    fill="#ed8936"
                                  />
                                )}
                              </g>
                            ))}
                          </>
                        )}
                      </svg>

                      <div className="absolute bottom-2 right-2 text-xs text-gray-400 bg-white/80 px-2 py-1 rounded">
                        {String(mockDrawing.metadata.title)} · {String(mockDrawing.metadata.scale)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-5 space-y-4">
          <div className="card p-4">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Target className="w-4 h-4" />
              图层管理
            </h3>
            <div className="space-y-2">
              {layers.map((layer) => (
                <button
                  key={layer.id}
                  onClick={() => toggleLayer(layer.id)}
                  className="w-full flex items-center justify-between p-2 hover:bg-gray-50 rounded transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-sm border border-gray-300"
                      style={{ backgroundColor: layer.color }}
                    />
                    <span className="text-sm text-gray-700">{layer.name}</span>
                  </div>
                  {layer.visible ? (
                    <Eye className="w-4 h-4 text-primary-600" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-gray-400" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {isAssemblyDrawing && dimensionHierarchy.length > 0 && (
            <div className="card p-4">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <GitBranch className="w-4 h-4" />
                尺寸层级树
              </h3>
              <div className="max-h-[200px] overflow-y-auto">
                {renderHierarchyTree(dimensionHierarchy)}
              </div>
            </div>
          )}

          <div className="card p-4">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Ruler className="w-4 h-4" />
              识别尺寸 ({dimensions.length})
            </h3>
            <div className="space-y-2 max-h-[220px] overflow-y-auto">
              {dimensions.map((dim) => (
                <div
                  key={dim.id}
                  className={`p-3 rounded-lg cursor-pointer transition-all ${
                    selectedDimension?.id === dim.id
                      ? 'bg-primary-50 border-2 border-primary-500'
                      : 'bg-gray-50 border border-transparent hover:bg-gray-100'
                  }`}
                  onClick={() => setSelectedDimension(dim)}
                  onMouseEnter={() => setHoveredDimension(dim.id)}
                  onMouseLeave={() => setHoveredDimension(null)}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono font-bold text-primary-600 text-sm">{dim.text}</span>
                    <div className="flex items-center gap-1">
                      {recognitionResult?.nonStandardTolerancesFound.includes(dim.id) && (
                        <span className="px-1.5 py-0.5 bg-status-warning text-white text-xs rounded">
                          非标
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">
                    {getDimensionTypeText(dim.type)}
                    {dim.tolerance && ` · 公差: +${dim.tolerance.upper}/${dim.tolerance.lower}`}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedDimension && (
            <div className="card p-4 border-2 border-primary-500">
              <h3 className="font-semibold text-gray-800 mb-3">尺寸详情</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">类型</span>
                  <span className="font-medium">{getDimensionTypeText(selectedDimension.type)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">数值</span>
                  <span className="font-mono font-bold">{selectedDimension.value} {selectedDimension.unit}</span>
                </div>
                {selectedDimension.tolerance && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">公差</span>
                    <span className="font-mono text-status-warning">
                      +{selectedDimension.tolerance.upper}/{selectedDimension.tolerance.lower}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-500">标注文本</span>
                  <span className="font-mono text-xs">{selectedDimension.text}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
