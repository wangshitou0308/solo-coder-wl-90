import React from 'react';
import { statusLabels } from '../../types/aircraft';
import { workCardStatusLabels, workCardPriorityLabels } from '../../types/maintenance';
import { adStatusLabels, faultSeverityLabels } from '../../types/airworthiness';
import { unitStatusLabels } from '../../types/material';

type StatusType = 'aircraft' | 'workcard' | 'priority' | 'ad' | 'fault' | 'material' | 'alert';

interface StatusBadgeProps {
  status: string;
  type: StatusType;
  showDot?: boolean;
}

const statusColors: Record<StatusType, Record<string, string>> = {
  aircraft: {
    'airworthy': 'bg-green-100 text-green-800',
    'maintenance': 'bg-yellow-100 text-yellow-800',
    'grounded': 'bg-red-100 text-red-800',
    'in-flight': 'bg-blue-100 text-blue-800',
  },
  workcard: {
    'draft': 'bg-gray-100 text-gray-800',
    'assigned': 'bg-blue-100 text-blue-800',
    'in-progress': 'bg-yellow-100 text-yellow-800',
    'completed': 'bg-green-100 text-green-800',
    'approved': 'bg-emerald-100 text-emerald-800',
    'rejected': 'bg-red-100 text-red-800',
  },
  priority: {
    'routine': 'bg-gray-100 text-gray-800',
    'urgent': 'bg-orange-100 text-orange-800',
    'emergency': 'bg-red-100 text-red-800',
  },
  ad: {
    'pending': 'bg-yellow-100 text-yellow-800',
    'in-progress': 'bg-blue-100 text-blue-800',
    'completed': 'bg-green-100 text-green-800',
    'overdue': 'bg-red-100 text-red-800 animate-breath',
    'not-applicable': 'bg-gray-100 text-gray-800',
  },
  fault: {
    'minor': 'bg-green-100 text-green-800',
    'major': 'bg-orange-100 text-orange-800',
    'critical': 'bg-red-100 text-red-800 animate-breath',
  },
  material: {
    'available': 'bg-green-100 text-green-800',
    'issued': 'bg-blue-100 text-blue-800',
    'quarantine': 'bg-yellow-100 text-yellow-800',
    'expired': 'bg-red-100 text-red-800',
    'installed': 'bg-purple-100 text-purple-800',
  },
  alert: {
    'normal': 'bg-green-100 text-green-800',
    'warning': 'bg-orange-100 text-orange-800',
    'critical': 'bg-red-100 text-red-800 animate-breath',
  },
};

const dotColors: Record<StatusType, Record<string, string>> = {
  aircraft: {
    'airworthy': 'bg-alert-normal',
    'maintenance': 'bg-alert-warning',
    'grounded': 'bg-alert-critical',
    'in-flight': 'bg-alert-info',
  },
  workcard: {
    'draft': 'bg-gray-400',
    'assigned': 'bg-alert-info',
    'in-progress': 'bg-alert-warning',
    'completed': 'bg-alert-normal',
    'approved': 'bg-green-600',
    'rejected': 'bg-alert-critical',
  },
  priority: {
    'routine': 'bg-gray-400',
    'urgent': 'bg-alert-warning',
    'emergency': 'bg-alert-critical',
  },
  ad: {
    'pending': 'bg-alert-warning',
    'in-progress': 'bg-alert-info',
    'completed': 'bg-alert-normal',
    'overdue': 'bg-alert-critical',
    'not-applicable': 'bg-gray-400',
  },
  fault: {
    'minor': 'bg-alert-normal',
    'major': 'bg-alert-warning',
    'critical': 'bg-alert-critical',
  },
  material: {
    'available': 'bg-alert-normal',
    'issued': 'bg-alert-info',
    'quarantine': 'bg-alert-warning',
    'expired': 'bg-alert-critical',
    'installed': 'bg-purple-500',
  },
  alert: {
    'normal': 'bg-alert-normal',
    'warning': 'bg-alert-warning',
    'critical': 'bg-alert-critical',
  },
};

const getLabel = (status: string, type: StatusType): string => {
  switch (type) {
    case 'aircraft':
      return statusLabels[status as keyof typeof statusLabels] || status;
    case 'workcard':
      return workCardStatusLabels[status as keyof typeof workCardStatusLabels] || status;
    case 'priority':
      return workCardPriorityLabels[status as keyof typeof workCardPriorityLabels] || status;
    case 'ad':
      return adStatusLabels[status as keyof typeof adStatusLabels] || status;
    case 'fault':
      return faultSeverityLabels[status as keyof typeof faultSeverityLabels] || status;
    case 'material':
      return unitStatusLabels[status as keyof typeof unitStatusLabels] || status;
    case 'alert':
      return status === 'normal' ? '正常' : status === 'warning' ? '警告' : '紧急';
    default:
      return status;
  }
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type, showDot = true }) => {
  const colorClass = statusColors[type]?.[status] || 'bg-gray-100 text-gray-800';
  const dotColor = dotColors[type]?.[status] || 'bg-gray-400';
  const label = getLabel(status, type);

  return (
    <span className={`status-badge ${colorClass}`}>
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${dotColor} mr-1.5`} />}
      {label}
    </span>
  );
};
