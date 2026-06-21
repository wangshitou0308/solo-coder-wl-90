import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Plane,
  Wrench,
  Package,
  FileWarning,
  ShieldAlert,
  FileBarChart,
  ChevronRight,
} from 'lucide-react';

interface MenuItem {
  path: string;
  icon: React.ReactNode;
  label: string;
  badge?: string;
  badgeColor?: string;
}

const menuItems: MenuItem[] = [
  { path: '/dashboard', icon: <LayoutDashboard size={20} />, label: '数据看板' },
  { path: '/fleet', icon: <Plane size={20} />, label: '机队管理' },
  { path: '/maintenance', icon: <Wrench size={20} />, label: '维修记录' },
  { path: '/material', icon: <Package size={20} />, label: '航材管理', badge: '2', badgeColor: 'bg-alert-critical' },
  { path: '/airworthiness', icon: <FileWarning size={20} />, label: '适航指令', badge: '1', badgeColor: 'bg-alert-critical' },
  { path: '/tech-status', icon: <ShieldAlert size={20} />, label: '技术状态' },
  { path: '/reports', icon: <FileBarChart size={20} />, label: '报表中心' },
];

const subMenuItems: Record<string, MenuItem[]> = {
  '/fleet': [
    { path: '/fleet', icon: null, label: '机队列表' },
    { path: '/fleet/life-parts', icon: null, label: '时寿件管理' },
    { path: '/fleet/flight-data', icon: null, label: '飞行数据录入' },
  ],
  '/maintenance': [
    { path: '/maintenance', icon: null, label: '工卡列表' },
    { path: '/maintenance/templates', icon: null, label: '工卡模板' },
    { path: '/maintenance/component-history', icon: null, label: '部件履历' },
  ],
  '/material': [
    { path: '/material', icon: null, label: '库存管理' },
    { path: '/material/transactions', icon: null, label: '出入库记录' },
    { path: '/material/tags', icon: null, label: '适航标签' },
  ],
  '/airworthiness': [
    { path: '/airworthiness', icon: null, label: 'AD/SB库' },
    { path: '/airworthiness/assessment', icon: null, label: '影响评估' },
    { path: '/airworthiness/tracking', icon: null, label: '执行跟踪' },
  ],
  '/tech-status': [
    { path: '/tech-status', icon: null, label: '保留项目' },
    { path: '/tech-status/mel-cdl', icon: null, label: 'MEL/CDL' },
    { path: '/tech-status/release', icon: null, label: '放行校验' },
  ],
};

export const Sidebar: React.FC<{ collapsed: boolean; onToggle: () => void }> = ({ collapsed, onToggle }) => {
  const [expandedMenus, setExpandedMenus] = React.useState<string[]>(['/fleet', '/maintenance', '/material', '/airworthiness', '/tech-status']);

  const toggleMenu = (path: string) => {
    setExpandedMenus(prev =>
      prev.includes(path) ? prev.filter(p => p !== path) : [...prev, path]
    );
  };

  const isParentActive = (parentPath: string) => {
    return window.location.pathname.startsWith(parentPath);
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-primary-500 text-white transition-all duration-300 z-40 ${collapsed ? 'w-16' : 'w-60'}`}
    >
      <div className="flex items-center justify-between h-16 px-4 border-b border-primary-600">
        {!collapsed && (
          <div className="flex items-center space-x-2">
            <Plane className="text-white" size={28} />
            <span className="font-display text-xl font-bold tracking-wider">CAMS</span>
          </div>
        )}
        <button
          onClick={onToggle}
          className="p-2 hover:bg-primary-600 rounded transition-colors"
        >
          <ChevronRight size={20} className={`transition-transform ${collapsed ? '' : 'rotate-180'}`} />
        </button>
      </div>

      <nav className="mt-4 overflow-y-auto h-[calc(100vh-4rem)] scrollbar-thin">
        {menuItems.map((item) => {
          const hasSubmenu = subMenuItems[item.path];
          const isExpanded = expandedMenus.includes(item.path);
          const active = isParentActive(item.path);

          return (
            <div key={item.path}>
              <div
                className={`sidebar-item ${active ? 'sidebar-item-active' : ''}`}
                onClick={() => hasSubmenu ? toggleMenu(item.path) : null}
              >
                {hasSubmenu ? (
                  <span className="flex items-center w-full">
                    <span className="flex items-center flex-1">
                      <span className="mr-3">{item.icon}</span>
                      {!collapsed && <span>{item.label}</span>}
                    </span>
                    {!collapsed && (
                      <span className="flex items-center space-x-2">
                        {item.badge && (
                          <span className={`${item.badgeColor} text-white text-xs px-2 py-0.5 rounded-full animate-pulse-slow`}>
                            {item.badge}
                          </span>
                        )}
                        <ChevronRight
                          size={16}
                          className={`transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                        />
                      </span>
                    )}
                  </span>
                ) : (
                  <NavLink
                    to={item.path}
                    className="flex items-center w-full"
                  >
                    <span className="mr-3">{item.icon}</span>
                    {!collapsed && <span>{item.label}</span>}
                    {!collapsed && item.badge && (
                      <span className={`ml-auto ${item.badgeColor} text-white text-xs px-2 py-0.5 rounded-full animate-pulse-slow`}>
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                )}
              </div>

              {hasSubmenu && isExpanded && !collapsed && (
                <div className="bg-primary-700">
                  {subMenuItems[item.path].map((subItem) => (
                    <NavLink
                      key={subItem.path}
                      to={subItem.path}
                      className={({ isActive }) =>
                        `flex items-center pl-12 pr-4 py-2 text-sm transition-colors ${isActive ? 'bg-primary-600 text-white' : 'text-neutral-300 hover:bg-primary-600 hover:text-white'}`
                      }
                    >
                      {subItem.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-primary-600 bg-primary-600">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-primary-400 flex items-center justify-center text-white font-semibold">
              管
            </div>
            <div>
              <div className="text-sm font-medium">管理员</div>
              <div className="text-xs text-neutral-300">系统管理员</div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
