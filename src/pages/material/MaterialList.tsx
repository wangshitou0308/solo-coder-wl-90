import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  Search,
  Plus,
  Filter,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  FileDown,
  ArrowUpDown,
  PackageOpen,
  FileQuestion,
  FileCheck,
  MoreVertical,
} from 'lucide-react';
import { useMaterialStore } from '../../store/materialStore';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatDate } from '../../utils/dateUtils';
import { checkTagValidity } from '../../utils/airworthinessChecker';

export const MaterialList: React.FC = () => {
  const navigate = useNavigate();
  const { materials, getLowStockMaterials, getExpiredTags, searchMaterials } = useMaterialStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const lowStock = getLowStockMaterials();
  const expiredTags = getExpiredTags();

  const filteredMaterials = materials.filter(mat => {
    const matchesSearch = searchQuery === '' ||
      mat.partNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mat.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filter === 'low') return mat.availableQuantity <= mat.minStockLevel;
    if (filter === 'expired') return mat.units.some(u => u.status === 'expired');
    if (filter === 'available') return mat.availableQuantity > 0;
    
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">航材管理</h1>
          <p className="text-neutral-500">管理航材库存、适航挂签和追溯</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary flex items-center">
            <FileDown size={16} className="mr-2" />
            导出库存
          </button>
          <button className="btn-primary flex items-center">
            <Plus size={16} className="mr-2" />
            新增航材
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4 bg-gradient-to-r from-primary-50 to-blue-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-500">航材总数</p>
              <p className="font-mono text-2xl font-bold text-neutral-900">{materials.length}</p>
            </div>
            <Package size={28} className="text-primary-600" />
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-r from-green-50 to-emerald-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-500">库存价值</p>
              <p className="font-mono text-2xl font-bold text-neutral-900">¥1.26M</p>
            </div>
            <CheckCircle size={28} className="text-green-600" />
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-r from-yellow-50 to-orange-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-500">低库存</p>
              <p className="font-mono text-2xl font-bold text-orange-600">{lowStock.length}</p>
            </div>
            <AlertTriangle size={28} className="text-orange-600" />
          </div>
        </div>
        <div className="card p-4 bg-gradient-to-r from-red-50 to-rose-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-neutral-500">标签过期</p>
              <p className="font-mono text-2xl font-bold text-red-600">{expiredTags.length}</p>
            </div>
            <AlertCircle size={28} className="text-red-600" />
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
          <input
            type="text"
            placeholder="搜索件号、名称..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2.5 border transition-colors ${filter === 'all' ? 'bg-primary-500 text-white border-primary-500' : 'bg-white text-neutral-700 border-neutral-300 hover:border-primary-500'}`}
          >
            全部
          </button>
          <button
            onClick={() => setFilter('low')}
            className={`px-4 py-2.5 border transition-colors ${filter === 'low' ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-neutral-700 border-neutral-300 hover:border-orange-500'}`}
          >
            低库存
          </button>
          <button
            onClick={() => setFilter('expired')}
            className={`px-4 py-2.5 border transition-colors ${filter === 'expired' ? 'bg-red-500 text-white border-red-500' : 'bg-white text-neutral-700 border-neutral-300 hover:border-red-500'}`}
          >
            过期标签
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>件号</th>
                <th>名称</th>
                <th>类别</th>
                <th>可用库存</th>
                <th>库位</th>
                <th>最小库存</th>
                <th>单位</th>
                <th>单价</th>
                <th>适航标签状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredMaterials.map((material) => {
                const isLowStock = material.availableQuantity <= material.minStockLevel;
                const hasExpiredTag = material.units.some(u => u.status === 'expired');
                const hasQuarantine = material.units.some(u => u.status === 'quarantine');

                return (
                  <tr key={material.id} className="hover:bg-neutral-50 cursor-pointer" onClick={() => navigate(`/material/${material.id}`)}>
                    <td className="font-mono text-primary-600">{material.partNumber}</td>
                    <td className="font-medium text-neutral-900">{material.name}</td>
                    <td className="text-neutral-600">{material.category}</td>
                    <td className="font-mono">
                      <span className={isLowStock ? 'text-red-600 font-bold' : 'text-neutral-900'}>
                        {material.availableQuantity}
                      </span>
                      {isLowStock && (
                        <div className="text-xs text-red-500">低库存告警</div>
                      )}
                    </td>
                    <td className="font-mono text-neutral-500">{material.location}</td>
                    <td className="font-mono text-neutral-500">{material.minStockLevel}</td>
                    <td className="text-neutral-600">{material.unit}</td>
                    <td className="font-mono text-neutral-600">¥{material.unitPrice.toFixed(2)}</td>
                    <td>
                      <div className="flex flex-col gap-1">
                        {material.units.slice(0, 2).map((unit) => {
                          const isTagValid = checkTagValidity(unit.airworthinessTag?.expirationDate);
                          return (
                            <div key={unit.id} className="flex items-center gap-1 text-xs">
                              {isTagValid ? (
                                <FileCheck size={12} className="text-green-500" />
                              ) : (
                                <FileQuestion size={12} className="text-red-500" />
                              )}
                              <span className={isTagValid ? 'text-green-600' : 'text-red-600'}>
                                {unit.serialNumber || unit.batchNumber}
                              </span>
                              {unit.airworthinessTag && (
                                <span className="text-neutral-400">
                                  ({unit.airworthinessTag.tagType})
                                </span>
                              )}
                            </div>
                          );
                        })}
                        {material.units.length > 2 && (
                          <span className="text-xs text-neutral-400">
                            还有 {material.units.length - 2} 件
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
                          }}
                          title="入库"
                        >
                          <PackageOpen size={16} />
                        </button>
                        <button
                          className="p-1.5 text-neutral-500 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          title="领用"
                        >
                          <ArrowUpDown size={16} />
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

      {filter === 'low' && lowStock.length === 0 && (
        <div className="card p-8 text-center">
          <CheckCircle size={48} className="mx-auto text-green-400 mb-4" />
          <p className="text-neutral-500">没有低库存航材</p>
        </div>
      )}

      {filter === 'expired' && expiredTags.length === 0 && (
        <div className="card p-8 text-center">
          <CheckCircle size={48} className="mx-auto text-green-400 mb-4" />
          <p className="text-neutral-500">所有适航标签均有效</p>
        </div>
      )}
    </div>
  );
};
