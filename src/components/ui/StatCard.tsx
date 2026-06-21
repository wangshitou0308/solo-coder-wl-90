import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple';
  onClick?: () => void;
}

const colorClasses = {
  blue: 'bg-blue-500',
  green: 'bg-alert-normal',
  yellow: 'bg-alert-warning',
  red: 'bg-alert-critical',
  purple: 'bg-purple-500',
};

const iconBgClasses = {
  blue: 'bg-blue-100 text-blue-600',
  green: 'bg-green-100 text-green-600',
  yellow: 'bg-yellow-100 text-yellow-600',
  red: 'bg-red-100 text-red-600',
  purple: 'bg-purple-100 text-purple-600',
};

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, trend, color = 'blue', onClick }) => {
  return (
    <div
      className={`card p-6 cursor-pointer transition-all duration-200 hover:scale-[1.02] ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-neutral-500 mb-1">{title}</p>
          <p className="font-mono text-3xl font-bold text-neutral-900">{value}</p>
          
          {trend && (
            <div className="flex items-center mt-2 text-sm">
              {trend.isPositive ? (
                <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
              )}
              <span className={trend.isPositive ? 'text-green-600' : 'text-red-600'}>
                {Math.abs(trend.value)}%
              </span>
              <span className="text-neutral-400 ml-1">vs 上周</span>
            </div>
          )}
        </div>
        
        <div className={`w-14 h-14 rounded-none flex items-center justify-center ${iconBgClasses[color]}`}>
          <Icon size={28} />
        </div>
      </div>
      
      <div className={`mt-4 h-1 ${colorClasses[color]} opacity-60`} />
    </div>
  );
};
