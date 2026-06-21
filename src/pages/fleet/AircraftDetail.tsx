import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAircraftStore } from '../../store/aircraftStore';
import { useMaintenanceStore } from '../../store/maintenanceStore';
import { useAirworthinessStore } from '../../store/airworthinessStore';
import {
  Plane,
  Clock,
  Calendar,
  FileText,
  Wrench,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  ArrowLeft,
  Plus,
  FileDown,
  PlayCircle,
} from 'lucide-react';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { calculateLifePartRemaining, getAlertColor, getAlertBgClass } from '../../utils/lifeCalculator';
import { formatDate, formatDurationFromHours, formatDateTime } from '../../utils/dateUtils';
import { generateLifePartsReport } from '../../utils/exportUtils';

export const AircraftDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { aircrafts, getCriticalLifeParts } = useAircraftStore();
  const { getWorkCardsByAircraft } = useMaintenanceStore();
  const { getDeferredItemsByAircraft, getMELItemsByAircraft, getFaultHoldsByAircraft } = useAirworthinessStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'lifeparts' | 'maintenance' | 'engines' | 'documents'>('overview');

  const aircraft = aircrafts.find(a => a.id === id);

  if (!aircraft) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle size={48} className="mx-auto text-neutral-400 mb-4" />
          <h2 className="text-xl font-semibold text-neutral-800">飞机不存在</h2>
          <button className="mt-4 btn-primary" onClick={() => navigate('/fleet')}>返回机队列表</button>
        </div>
      </div>
    );
  }

  const workCards = getWorkCardsByAircraft(aircraft.registration);
  const deferredItems = getDeferredItemsByAircraft(aircraft.id);
  const melItems = getMELItemsByAircraft(aircraft.id);
  const faultHolds = getFaultHoldsByAircraft(aircraft.id);

  const criticalParts = aircraft.lifeParts.filter(p => calculateLifePartRemaining(p).alertLevel === 'critical');
  const warningParts = aircraft.lifeParts.filter(p => calculateLifePartRemaining(p).alertLevel === 'warning');

  const handleExportLifeParts = () => {
    generateLifePartsReport(aircraft, aircraft.lifeParts);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/fleet')}
          className="p-2 hover:bg-neutral-100 hover:text-neutral-600 transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-primary-100 flex items-center justify-center">
              <Plane size={32} className="text-primary-600" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-neutral-900">{aircraft.registration}</h1>
                <StatusBadge status={aircraft.status} type="aircraft" />
              </div>
              <p className="text-lg text-neutral-500">{aircraft.model}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExportLifeParts} className="btn-secondary flex items-center">
            <FileDown size={16} className="mr-2" />
            导出时控件
          </button>
          <button className="btn-primary flex items-center">
            <PlayCircle size={16} className="mr-2" />
            录入飞行数据
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 flex items-center justify-center text-blue-600">
              <Clock size={20} />
            </div>
            <div>
              <p className="text-sm text-neutral-500">总飞行小时</p>
              <p className="font-mono text-xl font-bold text-neutral-900">{aircraft.totalFlightHours.toFixed(1)}</p>
              <p className="text-xs text-neutral-400">{formatDurationFromHours(aircraft.totalFlightHours)}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 flex items-center justify-center text-green-600">
              <FileText size={20} />
            </div>
            <div>
              <p className="text-sm text-neutral-500">总飞行循环</p>
              <p className="font-mono text-xl font-bold text-neutral-900">{aircraft.totalCycles}</p>
              <p className="text-xs text-neutral-400">次</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 flex items-center justify-center text-orange-600">
              <AlertTriangle size={20} />
            </div>
            <div>
              <p className="text-sm text-neutral-500">时寿件告警</p>
              <div className="flex items-center gap-2">
                {criticalParts.length > 0 && <span className="text-red-600 font-bold">{criticalParts.length} 紧急</span>}
                {warningParts.length > 0 && <span className="text-orange-600 font-bold">{warningParts.length} 警告</span>}
                {criticalParts.length === 0 && warningParts.length === 0 && <span className="text-green-600 font-bold">正常</span>}
              </div>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 flex items-center justify-center text-purple-600">
              <Wrench size={20} />
            </div>
            <div>
              <p className="text-sm text-neutral-500">未完工卡</p>
              <p className="font-mono text-xl font-bold text-neutral-900">{workCards.filter(w => w.status !== 'approved').length}</p>
              <p className="text-xs text-neutral-400">总计 {workCards.length} 张</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="flex gap-1 bg-neutral-100 p-1">
            {[
              { id: 'overview', label: '概览' },
              { id: 'lifeparts', label: '时寿件' },
              { id: 'maintenance', label: '维修记录' },
              { id: 'engines', label: '动力装置' },
              { id: 'documents', label: '文档资料' },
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
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-neutral-800 mb-4">基本信息</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between py-2 border-b border-neutral-100">
                      <span className="text-neutral-500">出厂日期</span>
                      <span className="text-neutral-900">{formatDate(aircraft.manufactureDate)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-neutral-100">
                      <span className="text-neutral-500">生产日期</span>
                      <span className="text-neutral-900">{formatDate(aircraft.manufactureDate)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-neutral-100">
                      <span className="text-neutral-500">运营人</span>
                      <span className="text-neutral-900">{aircraft.operator}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-neutral-100">
                      <span className="text-neutral-500">基地</span>
                      <span className="text-neutral-900">{aircraft.base}</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-neutral-500">适航证有效期</span>
                      <span className="text-neutral-900">{formatDate(aircraft.certificateExpiry)}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-neutral-800 mb-4">技术状态</h3>
                  <div className="space-y-3">
                    {deferredItems.length > 0 && (
                      <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 mb-3">
                        <div className="flex items-center gap-2">
                          <AlertTriangle size={18} className="text-yellow-600" />
                          <span className="font-medium text-yellow-800">保留工作项</span>
                          <span className="ml-auto font-mono text-sm text-yellow-600">{deferredItems.length} 项</span>
                        </div>
                      </div>
                    )}
                    {melItems.length > 0 && (
                      <div className="p-4 bg-orange-50 border-l-4 border-orange-400 mb-3">
                      <div className="flex items-center gap-2">
                        <AlertCircle size={18} className="text-orange-600" />
                        <span className="font-medium text-orange-800">MEL 项目</span>
                        <span className="ml-auto font-mono text-sm text-orange-600">{melItems.length} 项</span>
                      </div>
                    </div>
                    )}
                    {faultHolds.length > 0 && (
                      <div className="p-4 bg-red-50 border-l-4 border-red-400 mb-3">
                      <div className="flex items-center gap-2">
                        <AlertCircle size={18} className="text-red-600" />
                        <span className="font-medium text-red-800">故障保留</span>
                        <span className="ml-auto font-mono text-sm text-red-600">{faultHolds.length} 项</span>
                      </div>
                    </div>
                    )}
                    {deferredItems.length === 0 && melItems.length === 0 && faultHolds.length === 0 && (
                      <div className="p-4 bg-green-50 border-l-4 border-green-400">
                      <div className="flex items-center gap-2">
                        <CheckCircle size={18} className="text-green-600" />
                        <span className="font-medium text-green-800">无放行限制</span>
                      </div>
                    </div>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-neutral-800 mb-4">最近飞行记录</h3>
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>日期</th>
                        <th>起降机场</th>
                        <th>飞行小时</th>
                        <th>循环</th>
                        <th>机长</th>
                      </tr>
                    </thead>
                    <tbody>
                      {aircraft.flightRecords.slice(0, 5).map((record) => (
                        <tr key={record.id}>
                          <td>{formatDateTime(record.date)}</td>
                          <td>{record.departureAirport} → {record.arrivalAirport}</td>
                          <td className="font-mono">{record.flightHours.toFixed(1)}</td>
                          <td className="font-mono">{record.cycles}</td>
                          <td>{record.pilot}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'lifeparts' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-neutral-800">时寿件清单</h3>
                <button className="btn-primary flex items-center text-sm py-1.5">
                  <Plus size={14} className="mr-1.5" />
                  添加时寿件
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>部件描述</th>
                      <th>件号</th>
                      <th>序列号</th>
                      <th>装机日期</th>
                      <th>已用寿命</th>
                      <th>剩余寿命</th>
                      <th>下次更换</th>
                      <th>状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {aircraft.lifeParts.map((part) => {
                      const result = calculateLifePartRemaining(part);
                      return (
                        <tr key={part.id} className={getAlertBgClass(result.alertLevel)}>
                          <td className="font-medium text-neutral-900">{part.description}</td>
                          <td className="font-mono text-neutral-600">{part.partNumber}</td>
                          <td className="font-mono text-neutral-500">{part.serialNumber}</td>
                          <td className="text-neutral-600">{formatDate(part.installationDate)}</td>
                          <td className="font-mono text-neutral-600">
                            {part.currentHours.toFixed(1)} FH / {part.currentCycles} FC
                          </td>
                          <td className={`font-mono font-bold ${getAlertColor(result.alertLevel)}`}>
                            {result.remainingHours !== null ? `${result.remainingHours.toFixed(1)} FH` : '-'}
                            {result.remainingCycles !== null ? ` / ${result.remainingCycles} FC` : ''}
                          </td>
                          <td className="text-neutral-600">
                            {formatDate(part.nextReplacementDate)}
                          </td>
                          <td>
                            <StatusBadge status={result.alertLevel} type="alert" />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'maintenance' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-neutral-800">维修记录</h3>
                <button
                  className="btn-primary flex items-center text-sm py-1.5"
                  onClick={() => navigate('/maintenance/create')}
                >
                  <Plus size={14} className="mr-1.5" />
                  创建工卡
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>工卡号</th>
                      <th>标题</th>
                      <th>类型</th>
                      <th>ATA章节</th>
                      <th>状态</th>
                      <th>优先级</th>
                      <th>截止日期</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workCards.map((card) => (
                      <tr
                        key={card.id}
                        className="hover:bg-neutral-50 cursor-pointer"
                        onClick={() => {
                          navigate(`/maintenance/${card.id}`);
                        }}
                      >
                    <td className="font-mono text-primary-600">{card.cardNumber}</td>
                    <td className="font-medium text-neutral-900">{card.title}</td>
                    <td className="text-neutral-600">{card.type === 'scheduled' ? '定检' : '排故'}</td>
                    <td className="font-mono text-neutral-500">ATA {card.ataChapter}</td>
                    <td><StatusBadge status={card.status} type="workcard" /></td>
                    <td><StatusBadge status={card.priority} type="priority" /></td>
                    <td className="text-neutral-600">{formatDate(card.dueDate)}</td>
                  </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'engines' && (
            <div className="space-y-6">
              {aircraft.engines.map((engine, index) => (
                <div key={engine.id} className="p-6 border border-neutral-200">
                  <h3 className="font-semibold text-neutral-800 mb-4">发动机 #{index + 1}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-neutral-500">型号</p>
                      <p className="font-medium text-neutral-900">{engine.model}</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500">序列号</p>
                      <p className="font-mono text-neutral-900">{engine.serialNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500">装机日期</p>
                      <p className="text-neutral-900">{formatDate(engine.installationDate)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500">总小时</p>
                      <p className="font-mono text-neutral-900">{engine.totalHours.toFixed(1)} FH</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500">总循环</p>
                      <p className="font-mono text-neutral-900">{engine.totalCycles}</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500">TSN/CSN</p>
                      <p className="font-mono text-neutral-900">{engine.tsn.toFixed(1)} / {engine.csn}</p>
                    </div>
                  </div>
                </div>
              ))}

              {aircraft.propellers.map((prop, index) => (
                <div key={prop.id} className="p-6 border border-neutral-200">
                  <h3 className="font-semibold text-neutral-800 mb-4">螺旋桨/旋翼 #{index + 1}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-neutral-500">型号</p>
                      <p className="font-medium text-neutral-900">{prop.model}</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500">序列号</p>
                      <p className="font-mono text-neutral-900">{prop.serialNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500">装机日期</p>
                      <p className="text-neutral-900">{formatDate(prop.installationDate)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500">总小时</p>
                      <p className="font-mono text-neutral-900">{prop.totalHours.toFixed(1)} FH</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500">总循环</p>
                      <p className="font-mono text-neutral-900">{prop.totalCycles}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="text-center py-12">
              <FileText size={48} className="mx-auto text-neutral-300 mb-4" />
              <h3 className="text-lg font-medium text-neutral-600">文档资料</h3>
              <p className="text-neutral-400">适航证、维修方案等文档管理</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
