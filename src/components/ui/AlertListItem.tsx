import React from 'react';
import { Clock, AlertTriangle, AlertCircle, CheckCircle, ChevronRight } from 'lucide-react';
import { formatDate, daysUntil } from '../../utils/dateUtils';

interface AlertListItemProps {
  title: string;
  description: string;
  alertLevel: 'normal' | 'warning' | 'critical';
  dueDate: string;
  reference: string;
  aircraft?: string;
  onClick?: () => void;
}

const alertStyles = {
  normal: {
    dot: 'bg-alert-normal',
    border: 'border-l-green-500',
    icon: CheckCircle,
    iconColor: 'text-green-500',
  },
  warning: {
    dot: 'bg-alert-warning animate-pulse-slow',
    border: 'border-l-orange-500',
    icon: AlertTriangle,
    iconColor: 'text-orange-500',
  },
  critical: {
    dot: 'bg-alert-critical animate-breath',
    border: 'border-l-red-500',
    icon: AlertCircle,
    iconColor: 'text-red-500',
  },
};

export const AlertListItem: React.FC<AlertListItemProps> = ({
  title,
  description,
  alertLevel,
  dueDate,
  reference,
  aircraft,
  onClick,
}) => {
  const styles = alertStyles[alertLevel];
  const Icon = styles.icon;
  const daysLeft = daysUntil(dueDate);
  const isOverdue = daysLeft < 0;

  return (
    <div
      className={`flex items-center p-4 bg-white border border-l-4 ${styles.border} border-t border-r border-b border-neutral-200 hover:shadow-md transition-all duration-200 cursor-pointer group`}
      onClick={onClick}
    >
      <div className="flex-shrink-0 mr-4">
        <div className={`w-10 h-10 rounded-none flex items-center justify-center bg-neutral-100 ${styles.iconColor}`}>
          <Icon size={20} />
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-neutral-900 truncate">{title}</h4>
          <span className={`text-xs font-mono px-2 py-0.5 ${isOverdue ? 'bg-red-100 text-red-700' : daysLeft <= 7 ? 'bg-orange-100 text-orange-700' : 'bg-neutral-100 text-neutral-600'}`}>
            {isOverdue ? `已逾期 ${Math.abs(daysLeft)} 天` : `剩余 ${daysLeft} 天`}
          </span>
        </div>
        <p className="text-sm text-neutral-500 mt-1 truncate">{description}</p>
        <div className="flex items-center mt-2 text-xs text-neutral-400 space-x-4">
          <span className="flex items-center">
            <Clock size={12} className="mr-1" />
            {formatDate(dueDate)}
          </span>
          <span className="font-mono">{reference}</span>
          {aircraft && <span className="text-primary-600">{aircraft}</span>}
        </div>
      </div>

      <ChevronRight size={20} className="ml-4 text-neutral-300 group-hover:text-primary-500 transition-colors" />
    </div>
  );
};
