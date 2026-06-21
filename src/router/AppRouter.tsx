import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { Dashboard } from '../pages/dashboard/Dashboard';
import { FleetList } from '../pages/fleet/FleetList';
import { AircraftDetail } from '../pages/fleet/AircraftDetail';
import { MaintenanceList } from '../pages/maintenance/MaintenanceList';
import { MaterialList } from '../pages/material/MaterialList';
import { AirworthinessList } from '../pages/airworthiness/AirworthinessList';
import { TechStatus } from '../pages/techstatus/TechStatus';

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          
          <Route path="fleet" element={<FleetList />} />
          <Route path="fleet/:id" element={<AircraftDetail />} />
          <Route path="fleet/flight-data" element={<div className="p-8"><h1 className="text-2xl font-bold">飞行数据录入</h1><p className="mt-4 text-neutral-500">飞行数据录入功能模块</p></div>} />
          
          <Route path="maintenance" element={<MaintenanceList />} />
          <Route path="maintenance/:id" element={<div className="p-8"><h1 className="text-2xl font-bold">工卡详情</h1><p className="mt-4 text-neutral-500">工卡详情页面</p></div>} />
          <Route path="maintenance/create" element={<div className="p-8"><h1 className="text-2xl font-bold">创建工卡</h1><p className="mt-4 text-neutral-500">创建新工卡页面</p></div>} />
          
          <Route path="material" element={<MaterialList />} />
          <Route path="material/:id" element={<div className="p-8"><h1 className="text-2xl font-bold">航材详情</h1><p className="mt-4 text-neutral-500">航材详情页面</p></div>} />
          
          <Route path="airworthiness" element={<AirworthinessList />} />
          <Route path="airworthiness/:id" element={<div className="p-8"><h1 className="text-2xl font-bold">适航指令详情</h1><p className="mt-4 text-neutral-500">适航指令详情页面</p></div>} />
          <Route path="airworthiness/assessment" element={<div className="p-8"><h1 className="text-2xl font-bold">适航性评估</h1><p className="mt-4 text-neutral-500">适航性评估页面</p></div>} />
          
          <Route path="techstatus" element={<TechStatus />} />
          
          <Route path="reports" element={<div className="p-8"><h1 className="text-2xl font-bold">报表中心</h1><p className="mt-4 text-neutral-500">报表中心功能模块</p></div>} />
          
          <Route path="*" element={<div className="p-8"><h1 className="text-2xl font-bold">404 页面不存在</h1></div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
