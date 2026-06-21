import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plane,
  Search,
  Plus,
  Filter,
  MoreVertical,
  Clock,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Edit,
  FileDown,
} from 'lucide-react';
import { useAircraftStore } from '../../store/aircraftStore';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { calculateLifePartRemaining } from '../../utils/lifeCalculator';
import { formatDurationFromHours, formatDate } from '../../utils/dateUtils';
import { generateLifePartsReport } from '../../utils/exportUtils';

export const FleetList: React.FC = () => {
  const navigate = useNavigate();
  const { aircrafts, searchAircrafts } = useAircraftStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredAircrafts = aircrafts.filter(aircraft => {
    const matchesSearch = searchQuery === '' || aircraft.registration.toLowerCase().includes(searchQuery.toLowerCase()) || aircraft.model.toLowerCase().includes(searchQuery.toLowerCase()) || aircraft.serialNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || aircraft.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleExportLifePartsReport = (aircraftId: string) => {
    const aircraft = aircrafts.find(a => a.id === aircraftId);
    if (aircraft) {
      generateLifePartsReport(aircraft, aircraft.lifeParts);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">机队管理</h1>
          <p className="text-neutral-500">管理机队中的所有航空器档案和时寿件</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary flex items-center">
            <FileDown size={16} className="mr-2" />
            导出清单
          </button>
          <button className="btn-primary flex items-center">
            <Plus size={16} className="mr-2" />
            添加飞机
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
        <input
          type="text"
          placeholder="搜索注册号、型号、序列号..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>

      <div className="flex items-center gap-2">
        <Filter size={20} className="text-neutral-500" />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="all">全部状态</option>
          <option value="airworthy">适航</option>
          <option value="maintenance">维修中</option>
          <option value="grounded">停飞</option>
          <option value="in-flight">飞行中</option>
        </select>
      </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="card p-4 bg-gradient-to-r from-primary-50 to-blue-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-500">总计</p>
              <p className="font-mono text-2xl font-bold text-neutral-900">{aircrafts.length}</p>
            </div>
            <Plane size={28} className="text-primary-600" />
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-r from-green-50 to-emerald-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-500">适航</p>
              <p className="font-mono text-2xl font-bold text-neutral-900">{aircrafts.filter(a => a.status === 'airworthy').length}</p>
            </div>
            <CheckCircle size={28} className="text-green-600" />
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-r from-yellow-50 to-orange-50">
          <div className="flex items-center justify-between">
            <p className="text-sm text-neutral-500">维修中</p>
            <p className="font-mono text-2xl font-bold text-neutral-900">{aircrafts.filter(a => a.status === 'maintenance').length}</p>
            <AlertTriangle size={28} className="text-orange-600" />
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-r from-red-50 to-rose-50">
          <div className="flex items-center justify-between">
            <p className="text-sm text-neutral-500">停飞</p>
            <p className="font-mono text-2xl font-bold text-neutral-900">{aircrafts.filter(a => a.status === 'grounded').length}</p>
          <AlertCircle size={28} className="text-red-600" />
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>注册号</th>
                <th>型号</th>
                <th>序列号</th>
                <th>状态</th>
                <th>总飞行小时</th>
                <th>总循环</th>
                <th>出厂日期</th>
                <th>时寿件告警</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredAircrafts.map((aircraft) => {
                const criticalParts = aircraft.lifeParts.filter(p => {
                  const result = calculateLifePartRemaining(p);
                  return result.alertLevel === 'critical';
                });
                const warningParts = aircraft.lifeParts.filter(p => {
                  const result = calculateLifePartRemaining(p);
                  return result.alertLevel === 'warning';
                });

                return (
                  <tr
                    key={aircraft.id}
                    className="hover:bg-neutral-50 cursor-pointer"
                    onClick={() => {
                      navigate(`/fleet/${aircraft.id}`);
                    }}
                  >
                    <td>
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-primary-100 flex items-center justify-center mr-3">
                          <Plane size={16} className="text-primary-600" />
                        </div>
                        <div>
                          <span className="font-semibold text-neutral-900">{aircraft.registration}</span>
                        </div>
                      </div>
                    </td>
                    <td className="text-neutral-600">{aircraft.model}</td>
                    <td className="font-mono text-neutral-500">{aircraft.serialNumber}</td>
                    <td><StatusBadge status={aircraft.status} type="aircraft" /></td>
                    <td className="font-mono text-neutral-600">
                      {aircraft.totalFlightHours.toFixed(1)} FH
                      <div className="text-xs text-neutral-400">{formatDurationFromHours(aircraft.totalFlightHours)}</div>
                    </td>
                    <td className="font-mono text-neutral-600">{aircraft.totalCycles}</td>
                    <td className="text-neutral-600">{formatDate(aircraft.manufactureDate)}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        {criticalParts.length > 0 && (
                          <span className="flex items-center text-xs bg-red-100 text-red-700 px-2 py-0.5">
                            <AlertCircle size={12} className="mr-1" />
                            {criticalParts.length} 紧急
                          </span>
                        )}
                        {warningParts.length > 0 && (
                          <span className="flex items-center text-xs bg-orange-100 text-orange-700 px-2 py-0.5">
                            <AlertTriangle size={12} className="mr-1" />
                            {warningParts.length} 警告
                          </span>
                        )}
                        {criticalParts.length === 0 && warningParts.length === 0 && (
                          <span className="flex items-center text-xs bg-green-100 text-green-700 px-2 py-0.5">
                            <CheckCircle size={12} className="mr-1" />
                            正常
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          className="p-1.5 text-neutral-500 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExportLifePartsReport(aircraft.id);
                          }}
                          title="导出时控件清单"
                        >
                          <FileDown size={16} />
                        </button>
                        <button
                          className="p-1.5 text-neutral-500 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          title="编辑"
                        >
                          <Edit size={16} />
                        </button>
                        <div className="relative">
                          <button
                            className="p-1.5 text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 rounded transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            <MoreVertical size={16} />
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
