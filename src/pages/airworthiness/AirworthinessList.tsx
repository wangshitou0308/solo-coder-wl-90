import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileWarning,
  Search,
  Plus,
  AlertCircle,
  AlertTriangle,
  Clock,
  CheckCircle,
  FileDown,
  FileText,
  Shield,
  FileCheck,
} from 'lucide-react';
import { useAirworthinessStore } from '../../store/airworthinessStore';
import { useAircraftStore } from '../../store/aircraftStore';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatDate, daysUntil } from '../../utils/dateUtils';
import { generateADComplianceReport } from '../../utils/exportUtils';

export const AirworthinessList: React.FC = () => {
  const navigate = useNavigate();
  const { directives, getOverdueDirectives, getPendingDirectives, getAdStats } = useAirworthinessStore();
  const { aircrafts } = useAircraftStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState<'directives' | 'mel' | 'deferred' | 'assessment'>('directives');

  const stats = getAdStats();
  const overdue = getOverdueDirectives();
  const pending = getPendingDirectives();

  const filteredDirectives = directives.filter(ad => {
    const matchesSearch = searchQuery === '' ||
      ad.adNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ad.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ad.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleExportCompliance = () => {
    generateADComplianceReport(directives, aircrafts);
  };

  const handleReleaseCheck = (aircraftId: string) => {
    // 模拟放行检查
    alert('放行检查功能');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">适航指令与服务通告</h1>
          <p className="text-neutral-500">管理适航指令评估、执行和合规跟踪</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleExportCompliance} className="btn-secondary flex items-center">
            <FileDown size={16} className="mr-2" />
            合规性报告
          </button>
          <button className="btn-primary flex items-center">
            <Plus size={16} className="mr-2" />
            导入AD/SB
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4 bg-gradient-to-r from-primary-50 to-blue-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-500">AD/SB 总数</p>
              <p className="font-mono text-2xl font-bold text-neutral-900">{directives.length}</p>
            </div>
            <FileWarning size={28} className="text-primary-600" />
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-r from-yellow-50 to-orange-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-500">待执行</p>
              <p className="font-mono text-2xl font-bold text-orange-600">{stats.pending}</p>
            </div>
            <Clock size={28} className="text-orange-600" />
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-500">执行中</p>
              <p className="font-mono text-2xl font-bold text-blue-600">{stats['in-progress']}</p>
            </div>
            <FileText size={28} className="text-blue-600" />
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-r from-red-50 to-rose-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-500">已逾期</p>
              <p className="font-mono text-2xl font-bold text-red-600 animate-breath">{stats.overdue}</p>
            </div>
            <AlertCircle size={28} className="text-red-600 animate-breath" />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="flex gap-1 bg-neutral-100 p-1">
            {[
              { id: 'directives', label: '适航指令' },
              { id: 'mel', label: 'MEL 项目' },
              { id: 'deferred', label: '保留工作项' },
              { id: 'assessment', label: '机队评估' },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === tab.id ? 'bg-white text-primary-600 shadow-sm' : 'text-neutral-600 hover:text-neutral-800'}`}
                onClick={() => setActiveTab(tab.id as any)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'directives' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
                  <input
                    type="text"
                    placeholder="搜索AD编号、标题..."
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
                  <option value="pending">待执行</option>
                  <option value="in-progress">执行中</option>
                  <option value="completed">已完成</option>
                  <option value="overdue">已逾期</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>AD编号</th>
                      <th>标题</th>
                      <th>类型</th>
                      <th>类别</th>
                      <th>发布日期</th>
                      <th>合规期限</th>
                      <th>影响飞机</th>
                      <th>状态</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDirectives.map((ad) => {
                      const daysLeft = daysUntil(ad.complianceDeadline);
                      return (
                        <tr key={ad.id} className="hover:bg-neutral-50 cursor-pointer" onClick={() => navigate(`/airworthiness/${ad.id}`)}>
                          <td className="font-mono text-primary-600">{ad.adNumber}</td>
                          <td className="font-medium text-neutral-900">{ad.title}</td>
                          <td className="text-neutral-600">{ad.type === 'AD' ? '适航指令' : '服务通告'}</td>
                          <td>
                            <span className={`px-2 py-0.5 text-xs ${ad.category === 'emergency' ? 'bg-red-100 text-red-700' : ad.category === 'recurring' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>
                              {ad.category === 'emergency' ? '紧急' : ad.category === 'recurring' ? '重复性' : '一次性'}
                            </span>
                          </td>
                          <td className="text-neutral-600">{formatDate(ad.issueDate)}</td>
                          <td>
                            <div className={daysLeft < 0 ? 'text-red-600 font-bold' : daysLeft <= 30 ? 'text-orange-600' : 'text-neutral-600'}>
                              {formatDate(ad.complianceDeadline)}
                              <div className="text-xs">
                                {daysLeft < 0 ? `已逾期 ${Math.abs(daysLeft)} 天` : `剩余 ${daysLeft} 天`}
                              </div>
                            </div>
                          </td>
                          <td className="font-mono text-neutral-500">{ad.affectedAircrafts.length} 架</td>
                          <td>
                            <StatusBadge status={ad.status} type="ad" />
                          </td>
                          <td>
                            <button
                              className="p-1.5 text-neutral-500 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                              onClick={(e) => {
                                e.stopPropagation();
                              }}
                            >
                              <FileCheck size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'assessment' && (
            <div className="space-y-6">
              <div className="p-6 border-2 border-dashed border-neutral-300 rounded-lg text-center bg-neutral-50">
                <Shield size={48} className="mx-auto text-neutral-400 mb-4" />
                <h3 className="text-lg font-medium text-neutral-800 mb-2">适航性评估</h3>
                <p className="text-neutral-500 mb-4">对每架飞机进行适航性评估，检查适航指令执行情况、MEL项目和故障保留</p>
              </div>

              <div>
                <h3 className="font-semibold text-neutral-800 mb-4">机队适航性检查</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {aircrafts.map((aircraft) => (
                    <div key={aircraft.id} className="card p-4 hover:shadow-md transition-all cursor-pointer" onClick={() => navigate(`/fleet/${aircraft.id}`)}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary-100 flex items-center justify-center text-primary-600">
                            <FileCheck size={20} />
                          </div>
                          <div>
                            <div className="font-semibold text-neutral-900">{aircraft.registration}</div>
                            <div className="text-sm text-neutral-500">{aircraft.model}</div>
                          </div>
                        </div>
                        <StatusBadge status={aircraft.status} type="aircraft" />
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2 bg-neutral-50">
                          <div className="font-mono text-lg font-bold text-blue-600">
                            {directives.filter(d => d.affectedAircrafts.includes(aircraft.id) && d.status === 'completed').length}
                          </div>
                          <div className="text-xs text-neutral-500">已完成AD</div>
                        </div>
                        <div className="p-2 bg-yellow-50">
                          <div className="font-mono text-lg font-bold text-orange-600">
                            {directives.filter(d => d.affectedAircrafts.includes(aircraft.id) && d.status === 'pending').length}
                          </div>
                          <div className="text-xs text-neutral-500">待执行</div>
                        </div>
                        <div className="p-2 bg-red-50">
                          <div className="font-mono text-lg font-bold text-red-600">
                            {directives.filter(d => d.affectedAircrafts.includes(aircraft.id) && d.status === 'overdue').length}
                          </div>
                          <div className="text-xs text-neutral-500">已逾期</div>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReleaseCheck(aircraft.id);
                        }}
                        className="w-full mt-3 py-2 bg-primary-50 text-primary-600 hover:bg-primary-100 transition-colors text-sm font-medium"
                      >
                        执行放行检查
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'mel' && (
            <div className="text-center py-12">
              <FileText size={48} className="mx-auto text-neutral-300 mb-4" />
              <h3 className="text-lg font-medium text-neutral-600">MEL 项目管理</h3>
              <p className="text-neutral-400">最低设备清单项目管理功能</p>
            </div>
          )}

          {activeTab === 'deferred' && (
            <div className="text-center py-12">
              <FileText size={48} className="mx-auto text-neutral-300 mb-4" />
              <h3 className="text-lg font-medium text-neutral-600">保留工作项</h3>
              <p className="text-neutral-400">保留工作项管理功能</p>
            </div>
          )}
        </div>
      </div>

      {overdue.length > 0 && (
        <div className="p-6 bg-red-50 border-2 border-red-200 rounded-lg">
          <div className="flex items-start gap-4">
            <AlertCircle size={24} className="text-red-600 flex-shrink-0 mt-0.5 animate-breath" />
            <div>
              <h3 className="font-bold text-red-800 mb-2">紧急：已逾期适航指令</h3>
              <p className="text-red-700 mb-4">
                以下适航指令已逾期，相关飞机已自动停飞。请立即处理。
              </p>
              <div className="space-y-2">
                {overdue.map((ad) => (
                  <div key={ad.id} className="flex items-center justify-between p-3 bg-white border border-red-200 rounded">
                    <div>
                      <span className="font-mono font-medium text-red-700">{ad.adNumber}</span>
                      <span className="ml-3 text-neutral-700">{ad.title}</span>
                    </div>
                    <span className="text-red-600 text-sm font-mono">
                      逾期 {Math.abs(daysUntil(ad.complianceDeadline))} 天
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
