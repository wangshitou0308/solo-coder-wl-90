import React from 'react';
import { Bell, Search, Settings, RefreshCw } from 'lucide-react';
import { formatDateCN } from '../../utils/dateUtils';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const [notifications] = React.useState(5);

  return (
    <header className="h-16 bg-white border-b border-neutral-200 flex items-center justify-between px-6 sticky top-0 z-30">
      <div>
        <h1 className="font-display text-2xl font-semibold text-neutral-900 tracking-wide">{title}</h1>
        {subtitle && <p className="text-sm text-neutral-500 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center space-x-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
          <input
            type="text"
            placeholder="搜索注册号、件号、工卡号..."
            className="pl-10 pr-4 py-2 w-80 border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
          />
        </div>

        <button className="relative p-2 hover:bg-neutral-100 rounded transition-colors">
          <Bell size={20} className="text-neutral-600" />
          {notifications > 0 && (
            <span className="absolute top-1 right-1 w-5 h-5 bg-alert-critical text-white text-xs rounded-full flex items-center justify-center animate-breath">
              {notifications}
            </span>
          )}
        </button>

        <button className="p-2 hover:bg-neutral-100 rounded transition-colors">
          <RefreshCw size={20} className="text-neutral-600" />
        </button>

        <button className="p-2 hover:bg-neutral-100 rounded transition-colors">
          <Settings size={20} className="text-neutral-600" />
        </button>

        <div className="h-8 w-px bg-neutral-200 mx-2" />

        <div className="text-right">
          <div className="text-sm font-medium text-neutral-700">{formatDateCN(new Date())}</div>
          <div className="text-xs text-neutral-500">系统状态正常</div>
        </div>
      </div>
    </header>
  );
};
