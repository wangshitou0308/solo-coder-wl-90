import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wrench,
  Search,
  Plus,
  Filter,
  Clock,
  User,
  FileText,
  Calendar,
  ChevronRight,
  FileDown,
} from 'lucide-react';
import { useMaintenanceStore } from '../../store/maintenanceStore';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatDate, daysUntil } from '../../utils/dateUtils';

export const MaintenanceList: React.FC = () => {
  const navigate = useNavigate();
  const { workCards, templates, getWorkCardStats } = useMaintenanceStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const stats = getWorkCardStats();

  const filteredWorkCards = workCards.filter(card => {
    const matchesSearch = searchQuery === '' ||
      card.cardNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.aircraftRegistration.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || card.status === statusFilter;
    const matchesType = typeFilter === 'all' || card.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const getProgress = (card: any) => {
    const completed = card.steps.filter((s: any) => s.completed).length;
    const total = card.steps.length;
    return Math.round((completed / total) * 100);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">维修记录</h1>
          <p className="text-neutral-500">管理定检和排故工卡的创建、执行与审批</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary flex items-center">
            <FileDown size={16} className="mr-2" />
            导出记录
          </button>
          <button className="btn-primary flex items-center" onClick={() => navigate('/maintenance/create')}>
            <Plus size={16} className="mr-2" />
            创建工卡
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-sm text-neutral-500">草稿</p>
          <p className="font-mono text-2xl font-bold text-neutral-900">{stats.draft}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-neutral-500">进行中</p>
          <p className="font-mono text-2xl font-bold text-yellow-600">{stats['in-progress']}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-neutral-500">已完成待审批</p>
          <p className="font-mono text-2xl font-bold text-blue-600">{stats.completed}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-neutral-500">已批准</p>
          <p className="font-mono text-2xl font-bold text-green-600">{stats.approved}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
          <input
            type="text"
            placeholder="搜索工卡号、标题、飞机注册号..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="all">全部状态</option>
          <option value="draft">草稿</option>
          <option value="assigned">已分配</option>
          <option value="in-progress">进行中</option>
          <option value="completed">已完成</option>
          <option value="approved">已批准</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-4 py-2.5 border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="all">全部类型</option>
          <option value="scheduled">定检</option>
          <option value="troubleshooting">排故</option>
        </select>
      </div>

      <div className="space-y-4">
        {filteredWorkCards.map((card) => {
          const daysLeft = daysUntil(card.dueDate);
          const progress = getProgress(card);
          
          return (
            <div
              key={card.id}
              className="card hover:shadow-md transition-all cursor-pointer"
              onClick={() => navigate(`/maintenance/${card.id}`)}
            >
              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`w-12 h-12 flex items-center justify-center ${card.type === 'scheduled' ? 'bg-primary-100 text-primary-600' : 'bg-orange-100 text-orange-600'}`}>
                      <Wrench size={24} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-sm text-primary-600">{card.cardNumber}</span>
                        <StatusBadge status={card.type === 'scheduled' ? 'routine' : card.priority} type="priority" />
                        <StatusBadge status={card.status} type="workcard" />
                      </div>
                      <h3 className="font-semibold text-lg text-neutral-900 mt-1">{card.title}</h3>
                      <div className="flex items-center gap-4 mt-2 text-sm text-neutral-500 flex-wrap">
                        <span className="flex items-center">
                          <FileText size={14} className="mr-1" />
                          ATA {card.ataChapter}
                        </span>
                        <span className="flex items-center">
                          <User size={14} className="mr-1" />
                          {card.aircraftRegistration}
                        </span>
                        <span className="flex items-center">
                          <Calendar size={14} className="mr-1" />
                          {formatDate(card.dueDate)}
                        </span>
                        {card.assignedTo && (
                          <span className="flex items-center">
                            <User size={14} className="mr-1" />
                            {card.assignedTo}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className={`text-sm font-mono ${daysLeft < 0 ? 'text-red-600' : daysLeft <= 7 ? 'text-orange-600' : 'text-neutral-600'}`}>
                      {daysLeft < 0 ? `已逾期 ${Math.abs(daysLeft)} 天` : `剩余 ${daysLeft} 天`}
                    </div>
                    <div className="text-xs text-neutral-400 mt-1">
                      工时: {card.estimatedManHours} 小时
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-xs text-neutral-500 mb-1.5">
                    <span>工序进度</span>
                    <span>{card.steps.filter(s => s.completed).length}/{card.steps.length}</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {card.description && (
                  <p className="mt-3 text-sm text-neutral-600">{card.description}</p>
                )}

                {card.partConsumptions.length > 0 && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-neutral-500">
                    <Wrench size={12} />
                    <span>消耗航材 {card.partConsumptions.length} 项</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="font-semibold text-neutral-800">工卡模板</h3>
        </div>
        <div className="divide-y divide-neutral-100">
          {templates.map((template) => (
            <div
              key={template.id}
              className="p-4 hover:bg-neutral-50 cursor-pointer transition-colors"
              onClick={() => navigate(`/maintenance/create?template=${template.id}`)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-neutral-900">{template.name}</div>
                  <div className="text-sm text-neutral-500">
                    {template.description}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-neutral-400">
                    {template.steps.length} 个工序
                  </span>
                  <ChevronRight size={20} className="text-neutral-400" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
