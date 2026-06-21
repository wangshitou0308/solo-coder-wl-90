import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plane,
  Wrench,
  Package,
  FileWarning,
  Clock,
  AlertTriangle,
  AlertCircle,
  Plus,
  FileText,
  PackageOpen,
  FileSpreadsheet,
  PlayCircle,
  CheckCircle,
} from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { useAircraftStore } from '../../store/aircraftStore';
import { useMaintenanceStore } from '../../store/maintenanceStore';
import { useMaterialStore } from '../../store/materialStore';
import { useAirworthinessStore } from '../../store/airworthinessStore';
import { StatCard } from '../../components/ui/StatCard';
import { AlertListItem } from '../../components/ui/AlertListItem';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatDurationFromHours } from '../../utils/dateUtils';

const COLORS = ['#38B000', '#F77F00', '#D62828', '#0077B6'];

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { aircrafts, getAircraftStatusCounts, getCriticalLifeParts, getWarningLifeParts } = useAircraftStore();
  const { workCards, getWorkCardStats } = useMaintenanceStore();
  const { materials, getLowStockMaterials } = useMaterialStore();
  const { directives, getOverdueDirectives, getPendingDirectives, getAdStats } = useAirworthinessStore();

  const statusCounts = getAircraftStatusCounts();
  const workCardStats = getWorkCardStats();
  const adStats = getAdStats();
  const criticalParts = getCriticalLifeParts();
  const warningParts = getWarningLifeParts();
  const lowStockMaterials = getLowStockMaterials();
  const overdueDirectives = getOverdueDirectives();
  const pendingDirectives = getPendingDirectives();

  const fleetStatusData = [
    { name: '适航', value: statusCounts.airworthy, color: '#38B000' },
    { name: '维修中', value: statusCounts.maintenance, color: '#F77F00' },
    { name: '停飞', value: statusCounts.grounded, color: '#D62828' },
    { name: '飞行中', value: statusCounts['in-flight'], color: '#0077B6' },
  ];

  const maintenanceTrendData = [
    { month: '1月', 定检: 8, 排故: 5 },
    { month: '2月', 定检: 10, 排故: 7 },
    { month: '3月', 定检: 7, 排故: 4 },
    { month: '4月', 定检: 12, 排故: 8 },
    { month: '5月', 定检: 9, 排故: 6 },
    { month: '6月', 定检: 11, 排故: 9 },
  ];

  const adStatusData = [
    { name: '待执行', value: adStats.pending, color: '#F77F00' },
    { name: '执行中', value: adStats['in-progress'], color: '#0077B6' },
    { name: '已完成', value: adStats.completed, color: '#38B000' },
    { name: '已逾期', value: adStats.overdue, color: '#D62828' },
  ];

  const totalFlightHours = aircrafts.reduce((sum, a) => sum + a.totalFlightHours, 0);

  const quickActions = [
    { icon: Plus, label: '创建工卡', action: () => navigate('/maintenance'), color: 'bg-blue-500' },
    { icon: PlayCircle, label: '录入飞行数据', action: () => navigate('/fleet/flight-data'), color: 'bg-green-500' },
    { icon: PackageOpen, label: '航材入库', action: () => navigate('/material'), color: 'bg-purple-500' },
    { icon: FileSpreadsheet, label: '评估适航指令', action: () => navigate('/airworthiness/assessment'), color: 'bg-orange-500' },
  ];

  const allAlerts = [
    ...criticalParts.slice(0, 3).map(part => ({
      id: part.id,
      title: part.description,
      description: `${part.partNumber} - 剩余寿命不足10%`,
      alertLevel: 'critical' as const,
      dueDate: part.nextReplacementDate,
      reference: part.serialNumber,
      aircraft: aircrafts.find(a => a.lifeParts.some(p => p.id === part.id))?.registration,
    })),
    ...warningParts.slice(0, 2).map(part => ({
      id: part.id,
      title: part.description,
      description: `${part.partNumber} - 剩余寿命不足30%`,
      alertLevel: 'warning' as const,
      dueDate: part.nextReplacementDate,
      reference: part.serialNumber,
      aircraft: aircrafts.find(a => a.lifeParts.some(p => p.id === part.id))?.registration,
    })),
    ...overdueDirectives.map(ad => ({
      id: ad.id,
      title: ad.title,
      description: ad.adNumber,
      alertLevel: 'critical' as const,
      dueDate: ad.complianceDeadline,
      reference: ad.issuingAuthority,
      aircraft: ad.affectedAircrafts.length + '架飞机受影响',
    })),
    ...lowStockMaterials.slice(0, 2).map(mat => ({
      id: mat.id,
      title: mat.name,
      description: `${mat.partNumber} - 库存低于安全水平`,
      alertLevel: 'warning' as const,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      reference: `库存: ${mat.availableQuantity}/${mat.minStockLevel}`,
      aircraft: mat.location,
    })),
  ].sort((a, b) => {
    const priority = { critical: 0, warning: 1 };
    return priority[a.alertLevel] - priority[b.alertLevel];
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="机队规模"
          value={aircrafts.length}
          icon={Plane}
          color="blue"
          trend={{ value: 0, isPositive: true }}
          onClick={() => navigate('/fleet')}
        />
        <StatCard
          title="执行中工卡"
          value={workCardStats['in-progress'] + workCardStats['assigned']}
          icon={Wrench}
          color="yellow"
          trend={{ value: 12, isPositive: true }}
          onClick={() => navigate('/maintenance')}
        />
        <StatCard
          title="低库存航材"
          value={lowStockMaterials.length}
          icon={Package}
          color="red"
          trend={{ value: 5, isPositive: false }}
          onClick={() => navigate('/material')}
        />
        <StatCard
          title="待处理AD"
          value={pendingDirectives.length}
          icon={FileWarning}
          color="purple"
          trend={{ value: 0, isPositive: true }}
          onClick={() => navigate('/airworthiness')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card p-4">
            <h3 className="text-sm font-medium text-neutral-500 mb-2">总飞行小时</h3>
            <p className="font-mono text-2xl font-bold text-neutral-900">{totalFlightHours.toFixed(1)}</p>
            <p className="text-xs text-neutral-400 mt-1">{formatDurationFromHours(totalFlightHours)}</p>
          </div>
          <div className="card p-4">
            <h3 className="text-sm font-medium text-neutral-500 mb-2">总维修工时</h3>
            <p className="font-mono text-2xl font-bold text-neutral-900">1,248.5</p>
            <p className="text-xs text-neutral-400 mt-1">本月累计 156.0 小时</p>
          </div>
          <div className="card p-4">
            <h3 className="text-sm font-medium text-neutral-500 mb-2">航材库存总额</h3>
            <p className="font-mono text-2xl font-bold text-neutral-900">¥1,258,600</p>
            <p className="text-xs text-green-600 mt-1">良好周转</p>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-neutral-800 mb-4">快捷操作</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={action.action}
                className="flex flex-col items-center p-4 border border-neutral-200 hover:border-primary-500 hover:bg-primary-50 transition-all duration-200 group"
              >
                <div className={`w-10 h-10 ${action.color} flex items-center justify-center text-white mb-2 group-hover:scale-110 transition-transform`}>
                  <action.icon size={20} />
                </div>
                <span className="text-sm text-neutral-700">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold text-neutral-800 mb-4">机队状态分布</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={fleetStatusData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {fleetStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {fleetStatusData.map((item) => (
              <div key={item.name} className="flex items-center text-sm">
                <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }} />
                <span className="text-neutral-600">{item.name}: {item.value}架</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-neutral-800 mb-4">维修趋势</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={maintenanceTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e9ecef" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="定检" fill="#0A2463" radius={[4, 4, 0, 0]} />
              <Bar dataKey="排故" fill="#F77F00" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-neutral-800 mb-4">适航指令状态</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={adStatusData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {adStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <div className="text-center mt-2">
            <span className="text-sm text-neutral-500">合规率: </span>
            <span className="font-bold text-green-600">
              {((adStats.completed / directives.length) * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <div className="flex items-center">
              <AlertCircle className="mr-2 text-alert-critical" size={20} />
              <span>告警中心</span>
              <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full">
                {allAlerts.filter(a => a.alertLevel === 'critical').length} 紧急
              </span>
            </div>
            <button className="text-sm text-primary-600 hover:text-primary-700">查看全部</button>
          </div>
          <div className="divide-y divide-neutral-100 max-h-96 overflow-y-auto scrollbar-thin">
            {allAlerts.length > 0 ? (
              allAlerts.slice(0, 8).map((alert) => (
                <AlertListItem
                  key={alert.id}
                  title={alert.title}
                  description={alert.description}
                  alertLevel={alert.alertLevel}
                  dueDate={alert.dueDate}
                  reference={alert.reference}
                  aircraft={alert.aircraft}
                />
              ))
            ) : (
              <div className="p-8 text-center text-neutral-400">
                <CheckCircle size={48} className="mx-auto mb-2 text-green-400" />
                <p>暂无告警信息</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <div className="card-header flex items-center justify-between">
              <div className="flex items-center">
                <Plane className="mr-2 text-primary-500" size={20} />
                <span>机队概览</span>
              </div>
              <button
                onClick={() => navigate('/fleet')}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                查看全部
              </button>
            </div>
            <div className="divide-y divide-neutral-100">
              {aircrafts.slice(0, 4).map((aircraft) => (
                <div key={aircraft.id} className="p-4 hover:bg-neutral-50 transition-colors cursor-pointer" onClick={() => navigate(`/fleet/${aircraft.id}`)}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-primary-100 flex items-center justify-center text-primary-600 mr-3">
                        <Plane size={20} />
                      </div>
                      <div>
                        <div className="font-medium text-neutral-900">{aircraft.registration}</div>
                        <div className="text-sm text-neutral-500">{aircraft.model}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={aircraft.status} type="aircraft" />
                      <div className="text-xs text-neutral-400 mt-1 font-mono">
                        {aircraft.totalFlightHours.toFixed(1)} FH / {aircraft.totalCycles} FC
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header flex items-center justify-between">
              <div className="flex items-center">
                <Wrench className="mr-2 text-primary-500" size={20} />
                <span>进行中的工卡</span>
              </div>
              <button
                onClick={() => navigate('/maintenance')}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                查看全部
              </button>
            </div>
            <div className="divide-y divide-neutral-100">
              {workCards.filter(w => w.status === 'in-progress' || w.status === 'assigned').slice(0, 3).map((card) => (
                <div key={card.id} className="p-4 hover:bg-neutral-50 transition-colors cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-sm text-primary-600">{card.cardNumber}</span>
                        <StatusBadge status={card.priority} type="priority" />
                      </div>
                      <div className="font-medium text-neutral-900 truncate">{card.title}</div>
                      <div className="text-sm text-neutral-500">{card.aircraftRegistration} · ATA {card.ataChapter}</div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <StatusBadge status={card.status} type="workcard" />
                        <div className="text-xs text-neutral-400 mt-1 flex items-center">
                          <Clock size={12} className="mr-1" />
                          截止 {card.dueDate}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-neutral-500 mb-1">
                      <span>工序进度</span>
                      <span>{card.steps.filter(s => s.completed).length}/{card.steps.length}</span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill bg-primary-500"
                        style={{ width: `${(card.steps.filter(s => s.completed).length / card.steps.length) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
