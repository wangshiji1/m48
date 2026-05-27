import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Upload, FileText, Layers, Settings, ChevronLeft, ChevronRight, FileCode } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', icon: Home, label: '首页' },
  { path: '/upload', icon: Upload, label: '上传图纸' },
  { path: '/tasks', icon: Layers, label: '任务管理' },
  { path: '/settings', icon: Settings, label: '系统设置' },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-full bg-primary-950 text-white transition-all duration-300 z-50 flex flex-col',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex items-center justify-between p-4 border-b border-primary-800">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent-500 rounded-lg flex items-center justify-center">
              <FileCode className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg">图纸校核</h1>
              <p className="text-xs text-primary-300">智能审核系统</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-10 h-10 bg-accent-500 rounded-lg flex items-center justify-center mx-auto">
            <FileCode className="w-6 h-6 text-white" />
          </div>
        )}
        <button
          onClick={onToggle}
          className="p-2 hover:bg-primary-800 rounded-lg transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <ChevronLeft className="w-5 h-5" />
          )}
        </button>
      </div>

      <nav className="flex-1 py-4 px-2">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={cn(
                  'flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200',
                  isActive(item.path)
                    ? 'bg-accent-600 text-white shadow-lg'
                    : 'text-primary-200 hover:bg-primary-800 hover:text-white'
                )}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && <span className="font-medium">{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {!collapsed && (
        <div className="p-4 border-t border-primary-800">
          <div className="bg-primary-900 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-accent-400" />
              <span className="text-sm font-medium">系统状态</span>
            </div>
            <div className="text-xs text-primary-300">
              <p>CV 模型: 已加载</p>
              <p>大模型: 在线</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
