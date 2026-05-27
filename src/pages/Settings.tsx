import { useState } from 'react';
import { Save, Settings as SettingsIcon, AlertCircle, CheckCircle2, Database, Brain, Eye, FileText, Plus, Trash2, Edit2, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { enterpriseToleranceLibrary } from '../services/enhancedRecognitionService';
import type { NonStandardTolerance } from '../services/enhancedRecognitionService';

export function Settings() {
  const { customTolerances, addCustomTolerance, removeCustomTolerance } = useAppStore();
  const [settings, setSettings] = useState({
    cvModel: 'yolov8',
    llmModel: 'gpt-4-turbo',
    toleranceStandard: 'gb',
    autoCheck: true,
    exportFormat: 'pdf',
    notifyEmail: true,
    defaultUnit: 'mm',
  });

  const [saved, setSaved] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTolerance, setNewTolerance] = useState<Partial<Omit<NonStandardTolerance, 'pattern'>> & { pattern: string }>({
    name: '',
    description: '',
    pattern: '',
    upper: 0,
    lower: 0,
    applicableDimensions: [],
    source: 'enterprise',
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleAddTolerance = () => {
    if (!newTolerance.name || !newTolerance.pattern) return;

    const tol: NonStandardTolerance = {
      id: `custom-${Date.now()}`,
      name: newTolerance.name,
      description: newTolerance.description || '',
      pattern: new RegExp(newTolerance.pattern, 'gi'),
      upper: newTolerance.upper || 0,
      lower: newTolerance.lower || 0,
      applicableDimensions: newTolerance.applicableDimensions || [],
      source: 'custom',
    };

    addCustomTolerance(tol);
    setShowAddModal(false);
    setNewTolerance({
      name: '',
      description: '',
      pattern: '',
      upper: 0,
      lower: 0,
      applicableDimensions: [],
      source: 'enterprise',
    } as Partial<Omit<NonStandardTolerance, 'pattern'>> & { pattern: string });
  };

  const allTolerances = [...enterpriseToleranceLibrary, ...customTolerances];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">系统设置</h2>
        <button
          onClick={handleSave}
          className="btn-primary flex items-center gap-2"
        >
          {saved ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              已保存
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              保存设置
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary-600" />
            AI 模型配置
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CV 视觉识别模型
              </label>
              <select
                value={settings.cvModel}
                onChange={(e) => setSettings({ ...settings, cvModel: e.target.value })}
                className="input-field"
              >
                <option value="yolov8">YOLOv8 (高精度)</option>
                <option value="yolov5">YOLOv5 (快速)</option>
                <option value="detr">DETR (Transformer)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                大语言模型
              </label>
              <select
                value={settings.llmModel}
                onChange={(e) => setSettings({ ...settings, llmModel: e.target.value })}
                className="input-field"
              >
                <option value="gpt-4-turbo">GPT-4 Turbo</option>
                <option value="gpt-4">GPT-4</option>
                <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                <option value="claude-3">Claude 3 Opus</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-primary-600" />
            校核规则配置
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                公差标准
              </label>
              <select
                value={settings.toleranceStandard}
                onChange={(e) => setSettings({ ...settings, toleranceStandard: e.target.value })}
                className="input-field"
              >
                <option value="gb">GB 国家标准 (中国)</option>
                <option value="iso">ISO 国际标准</option>
                <option value="ansi">ANSI 美国标准</option>
                <option value="jis">JIS 日本标准</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                默认单位
              </label>
              <select
                value={settings.defaultUnit}
                onChange={(e) => setSettings({ ...settings, defaultUnit: e.target.value })}
                className="input-field"
              >
                <option value="mm">毫米 (mm)</option>
                <option value="cm">厘米 (cm)</option>
                <option value="m">米 (m)</option>
                <option value="inch">英寸 (inch)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary-600" />
            自动检测选项
          </h3>
          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
              <div>
                <p className="font-medium text-gray-800">自动启动校核</p>
                <p className="text-sm text-gray-500">上传完成后自动开始校核</p>
              </div>
              <input
                type="checkbox"
                checked={settings.autoCheck}
                onChange={(e) => setSettings({ ...settings, autoCheck: e.target.checked })}
                className="w-5 h-5 text-primary-600 rounded"
              />
            </label>
            <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
              <div>
                <p className="font-medium text-gray-800">邮件通知</p>
                <p className="text-sm text-gray-500">校核完成后发送邮件通知</p>
              </div>
              <input
                type="checkbox"
                checked={settings.notifyEmail}
                onChange={(e) => setSettings({ ...settings, notifyEmail: e.target.checked })}
                className="w-5 h-5 text-primary-600 rounded"
              />
            </label>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary-600" />
            导出配置
          </h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              默认导出格式
            </label>
            <select
              value={settings.exportFormat}
              onChange={(e) => setSettings({ ...settings, exportFormat: e.target.value })}
              className="input-field"
            >
              <option value="pdf">PDF 格式</option>
              <option value="excel">Excel 格式</option>
              <option value="word">Word 格式</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <Database className="w-5 h-5 text-primary-600" />
            企业非标公差库
          </h3>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center gap-2 text-sm py-2"
          >
            <Plus className="w-4 h-4" />
            添加自定义公差
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">公差名称</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">描述</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">匹配模式</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">上偏差</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">下偏差</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">来源</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              {allTolerances.map((tol) => (
                <tr key={tol.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <span className="font-medium text-gray-800">{tol.name}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-sm text-gray-600">{tol.description}</span>
                  </td>
                  <td className="py-3 px-4">
                    <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {tol.pattern.source}
                    </code>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-mono text-sm text-status-warning">+{tol.upper}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-mono text-sm text-status-info">{tol.lower}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      tol.source === 'enterprise'
                        ? 'bg-primary-100 text-primary-700'
                        : 'bg-accent-100 text-accent-700'
                    }`}>
                      {tol.source === 'enterprise' ? '企业标准' : '自定义'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {tol.source === 'custom' && (
                      <button
                        onClick={() => removeCustomTolerance(tol.id)}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-gray-800 mb-6 flex items-center gap-2">
          <Database className="w-5 h-5 text-primary-600" />
          系统信息
        </h3>
        <div className="grid grid-cols-4 gap-6">
          <div>
            <p className="text-sm text-gray-500">系统版本</p>
            <p className="font-mono text-lg font-semibold">v1.1.0</p>
            <p className="text-xs text-accent-600">增强识别版</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">CV 模型状态</p>
            <p className="text-lg font-semibold text-status-success flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              已加载
            </p>
            <p className="text-xs text-gray-400">支持手绘图纸增强识别</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">大模型状态</p>
            <p className="text-lg font-semibold text-status-success flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              在线
            </p>
            <p className="text-xs text-gray-400">支持非标公差语义识别</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">公差规则数</p>
            <p className="font-mono text-lg font-semibold">{allTolerances.length}</p>
            <p className="text-xs text-gray-400">支持装配层级解析</p>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-800">添加自定义公差</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">公差名称</label>
                <input
                  type="text"
                  value={newTolerance.name}
                  onChange={(e) => setNewTolerance({ ...newTolerance, name: e.target.value })}
                  placeholder="例如：特殊配合公差"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">描述</label>
                <input
                  type="text"
                  value={newTolerance.description}
                  onChange={(e) => setNewTolerance({ ...newTolerance, description: e.target.value })}
                  placeholder="公差用途说明"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">匹配正则表达式</label>
                <input
                  type="text"
                  value={newTolerance.pattern}
                  onChange={(e) => setNewTolerance({ ...newTolerance, pattern: e.target.value })}
                  placeholder="例如：特殊配合|特配"
                  className="input-field font-mono text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">上偏差</label>
                  <input
                    type="number"
                    step="0.001"
                    value={newTolerance.upper}
                    onChange={(e) => setNewTolerance({ ...newTolerance, upper: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">下偏差</label>
                  <input
                    type="number"
                    step="0.001"
                    value={newTolerance.lower}
                    onChange={(e) => setNewTolerance({ ...newTolerance, lower: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="btn-secondary flex-1"
              >
                取消
              </button>
              <button
                onClick={handleAddTolerance}
                className="btn-primary flex-1"
              >
                添加
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
