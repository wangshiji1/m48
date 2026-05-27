import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const pageTitles: Record<string, string> = {
    '/': '首页',
    '/upload': '上传图纸',
    '/tasks': '任务管理',
    '/analysis': '图纸解析',
    '/report': '校核报告',
    '/settings': '系统设置',
  };

  const getPageTitle = () => {
    const path = window.location.pathname;
    for (const [key, value] of Object.entries(pageTitles)) {
      if (path.startsWith(key) && key !== '/') {
        return value;
      }
    }
    return path === '/' ? pageTitles['/'] : '图纸校核系统';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <div
        className={`transition-all duration-300 ${
          sidebarCollapsed ? 'ml-16' : 'ml-64'
        }`}
      >
        <Topbar title={getPageTitle()} />
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
