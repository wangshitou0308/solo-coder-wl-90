import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  FileText,
  Clock,
  Wrench,
  Plane,
  Lock,
  Unlock,
  FileCheck,
} from 'lucide-react';
import { useAircraftStore } from '../../store/aircraftStore';
import { useAirworthinessStore } from '../../store/airworthinessStore';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatDate, daysUntil } from '../../utils/dateUtils';
import { performReleaseCheck } from '../../utils/airworthinessChecker';

export const TechStatus: React.FC = () => {
  const navigate = useNavigate();
  const { aircrafts } = useAircraftStore();
  const { deferredItems, melItems, faultHolds, performReleaseCheck: storeReleaseCheck } = useAirworthinessStore();
  const [selectedAircraft, setSelectedAircraft] = useState<string | null>(null);
  const [checkResult, setCheckResult] = useState<any>(null);

  const handlePerformReleaseCheck = (aircraftId: string) => {
    const aircraft = aircrafts.find(a => a.id === aircraftId);
    if (aircraft) {
      const result = storeReleaseCheck(aircraftId, '测试人员');
      setCheckResult(result);
      setSelectedAircraft(aircraftId);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">飞机技术状态</h1>
          <p className="text-neutral-500">管理飞机放行限制、MEL项目、故障保留和适航性</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary flex items-center">
            <FileCheck size={16} className="mr-2" />
            适航性报告
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4 bg-gradient-to-r from-primary-50 to-blue-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-500">在册飞机</p>
              <p className="font-mono text-2xl font-bold text-neutral-900">{aircrafts.length}</p>
            </div>
            <Plane size={28} className="text-primary-600" />
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-r from-yellow-50 to-orange-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-500">保留工作项</p>
              <p className="font-mono text-2xl font-bold text-orange-600">{deferredItems.filter(d => d.status === 'open').length}</p>
            </div>
            <FileText size={28} className="text-orange-600" />
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-500">MEL 项目</p>
              <p className="font-mono text-2xl font-bold text-blue-600">{melItems.filter(m => m.status === 'active').length}</p>
            </div>
            <Wrench size={28} className="text-blue-600" />
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-r from-red-50 to-rose-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-500">故障保留</p>
              <p className="font-mono text-2xl font-bold text-red-600">{faultHolds.filter(f => f.status === 'open').length}</p>
            </div>
            <AlertCircle size={28} className="text-red-600" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-neutral-800">机队适航状态</h3>
          </div>
          <div className="divide-y divide-neutral-100">
            {aircrafts.map((aircraft) => {
              const aircraftDeferred = deferredItems.filter(d => d.aircraftId === aircraft.id && d.status === 'open');
              const aircraftMEL = melItems.filter(m => m.aircraftId === aircraft.id && m.status === 'active');
              const aircraftFaults = faultHolds.filter(f => f.aircraftId === aircraft.id && f.status === 'open');
              
              const hasBlockingItems = aircraft.status === 'grounded' || 
                aircraftFaults.some(f => f.severity === 'critical');

              return (
                <div key={aircraft.id} className="p-4 hover:bg-neutral-50 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 flex items-center justify-center ${hasBlockingItems ? 'bg-red-100 text-red-600' : aircraft.status === 'airworthy' ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                        {hasBlockingItems ? <Lock size={20} /> : <Plane size={20} />}
                      </div>
                      <div>
                        <div className="font-semibold text-neutral-900">{aircraft.registration}</div>
                        <div className="text-sm text-neutral-500">{aircraft.model}</div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <StatusBadge status={aircraft.status} type="aircraft" />
                      {hasBlockingItems && (
                        <span className="text-xs text-red-600 flex items-center">
                          <Lock size={12} className="mr-1" />
                          已锁机
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-sm mb-3">
                    <div className={`p-2 ${aircraftDeferred.length > 0 ? 'bg-yellow-50' : 'bg-neutral-50'}`}>
                      <div className={`font-mono font-bold ${aircraftDeferred.length > 0 ? 'text-yellow-600' : 'text-neutral-400'}`}>
                        {aircraftDeferred.length}
                      </div>
                      <div className="text-xs text-neutral-500">保留项</div>
                    </div>
                    <div className={`p-2 ${aircraftMEL.length > 0 ? 'bg-blue-50' : 'bg-neutral-50'}`}>
                      <div className={`font-mono font-bold ${aircraftMEL.length > 0 ? 'text-blue-600' : 'text-neutral-400'}`}>
                        {aircraftMEL.length}
                      </div>
                      <div className="text-xs text-neutral-500">MEL</div>
                    </div>
                    <div className={`p-2 ${aircraftFaults.length > 0 ? 'bg-red-50' : 'bg-neutral-50'}`}>
                      <div className={`font-mono font-bold ${aircraftFaults.length > 0 ? 'text-red-600' : 'text-neutral-400'}`}>
                        {aircraftFaults.length}
                      </div>
                      <div className="text-xs text-neutral-500">故障</div>
                    </div>
                  </div>

                  <button
                    onClick={() => handlePerformReleaseCheck(aircraft.id)}
                    className="w-full py-2 text-sm font-medium transition-colors border border-neutral-300 hover:border-primary-500 hover:text-primary-600 hover:bg-primary-50"
                  >
                    <Shield size={14} className="inline mr-1.5" />
                    放行检查
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          {checkResult && selectedAircraft && (
            <div className="card">
              <div className="card-header flex items-center justify-between">
                <h3 className="font-semibold text-neutral-800 flex items-center">
                  <Shield size={20} className="mr-2 text-primary-600" />
                  放行检查结果
                </h3>
                <span className={`px-3 py-1 text-sm font-medium ${checkResult.canRelease ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {checkResult.canRelease ? '可以放行' : '禁止放行'}
                </span>
              </div>
              <div className="p-4 space-y-4">
                <div className="text-sm text-neutral-500 mb-4">
                  检查时间: {new Date(checkResult.checkTime).toLocaleString()}
                  <br />
                  检查人员: {checkResult.checkedBy}
                </div>

                {checkResult.blockingItems.length > 0 && (
                  <div>
                    <h4 className="font-medium text-red-700 mb-2 flex items-center">
                      <AlertCircle size={16} className="mr-2" />
                      禁止放行项 ({checkResult.blockingItems.length})
                    </h4>
                    <div className="space-y-2">
                      {checkResult.blockingItems.map((item: any) => (
                        <div key={item.id} className="p-3 bg-red-50 border-l-4 border-red-400">
                          <div className="font-medium text-red-800">{item.description}</div>
                          <div className="text-sm text-red-600 mt-1">{item.remark}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {checkResult.warningItems.length > 0 && (
                  <div>
                    <h4 className="font-medium text-orange-700 mb-2 flex items-center">
                      <AlertTriangle size={16} className="mr-2" />
                      警告项 ({checkResult.warningItems.length})
                    </h4>
                    <div className="space-y-2">
                      {checkResult.warningItems.map((item: any) => (
                        <div key={item.id} className="p-3 bg-orange-50 border-l-4 border-orange-400">
                          <div className="font-medium text-orange-800">{item.description}</div>
                          <div className="text-sm text-orange-600 mt-1">{item.remark}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {checkResult.infoItems.length > 0 && (
                  <div>
                    <h4 className="font-medium text-blue-700 mb-2 flex items-center">
                      <FileText size={16} className="mr-2" />
                      提示项 ({checkResult.infoItems.length})
                    </h4>
                    <div className="space-y-2">
                      {checkResult.infoItems.map((item: any) => (
                        <div key={item.id} className="p-3 bg-blue-50 border-l-4 border-blue-400">
                          <div className="font-medium text-blue-800">{item.description}</div>
                          <div className="text-sm text-blue-600 mt-1">{item.remark}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {checkResult.canRelease && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-center">
                    <CheckCircle size={32} className="mx-auto text-green-600 mb-2" />
                    <p className="font-medium text-green-800">该飞机符合适航要求，可以放行</p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-header">
              <h3 className="font-semibold text-neutral-800">故障保留</h3>
            </div>
            <div className="divide-y divide-neutral-100 max-h-80 overflow-y-auto">
              {faultHolds.filter(f => f.status === 'open').map((fault) => {
                const aircraft = aircrafts.find(a => a.id === fault.aircraftId);
                return (
                  <div key={fault.id} className="p-4 hover:bg-neutral-50">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={fault.severity} type="fault" />
                        <span className="font-mono text-xs text-neutral-500">{fault.faultNumber}</span>
                      </div>
                      <span className="text-sm text-neutral-500">{aircraft?.registration}</span>
                    </div>
                    <div className="font-medium text-neutral-900 mb-1">{fault.description}</div>
                    <div className="text-sm text-neutral-600 mb-2">{fault.systemAffected}</div>
                    <div className="flex items-center justify-between text-xs text-neutral-400">
                      <span className="flex items-center">
                        <Clock size={12} className="mr-1" />
                        发现日期: {formatDate(fault.reportedDate)}
                      </span>
                      <span className={daysUntil(fault.resolutionDeadline) < 0 ? 'text-red-500' : ''}>
                        截止: {formatDate(fault.resolutionDeadline)}
                      </span>
                    </div>
                  </div>
                );
              })}
              {faultHolds.filter(f => f.status === 'open').length === 0 && (
                <div className="p-8 text-center text-neutral-400">
                  <CheckCircle size={48} className="mx-auto mb-2 text-green-400" />
                  <p>无未处理故障保留</p>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="font-semibold text-neutral-800">MEL 项目</h3>
            </div>
            <div className="divide-y divide-neutral-100 max-h-80 overflow-y-auto">
              {melItems.filter(m => m.status === 'active').map((mel) => {
                const aircraft = aircrafts.find(a => a.id === mel.aircraftId);
                return (
                  <div key={mel.id} className="p-4 hover:bg-neutral-50">
                    <div className="flex items-start justify-between mb-2">
                      <span className={`px-2 py-0.5 text-xs ${mel.category === 'A' ? 'bg-red-100 text-red-700' : mel.category === 'B' ? 'bg-orange-100 text-orange-700' : mel.category === 'C' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>
                        {mel.category} 类
                      </span>
                      <span className="text-sm text-neutral-500">{aircraft?.registration}</span>
                    </div>
                    <div className="font-mono text-sm text-primary-600 mb-1">{mel.melReference}</div>
                    <div className="font-medium text-neutral-900 mb-1">{mel.itemDescription}</div>
                    <div className="flex items-center justify-between text-xs text-neutral-400 mt-2">
                      <span>维修期限: {mel.repairInterval} 天</span>
                      <span>开始日期: {formatDate(mel.startDate)}</span>
                    </div>
                  </div>
                );
              })}
              {melItems.filter(m => m.status === 'active').length === 0 && (
                <div className="p-8 text-center text-neutral-400">
                  <CheckCircle size={48} className="mx-auto mb-2 text-green-400" />
                  <p>无激活的 MEL 项目</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
