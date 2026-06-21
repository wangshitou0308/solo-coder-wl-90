## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层"
        A["React 18 + TypeScript"]
        B["Vite 构建工具"]
        C["TailwindCSS 3 样式"]
        D["React Router v6 路由"]
        E["Zustand 状态管理"]
        F["Recharts 图表库"]
        G["Lucide React 图标"]
    end
    
    subgraph "业务组件层"
        H["数据看板组件"]
        I["机队管理组件"]
        J["维修记录组件"]
        K["航材管理组件"]
        L["适航指令组件"]
        M["技术状态组件"]
        N["报表中心组件"]
    end
    
    subgraph "数据层"
        O["Mock 数据服务"]
        P["LocalStorage 持久化"]
        Q["API 接口层 (TypeScript 定义)"]
    end
    
    subgraph "工具层"
        R["日期计算工具"]
        S["适航校验引擎"]
        T["寿命计算引擎"]
        U["导出工具 (Excel/PDF)"]
    end
    
    A --> H & I & J & K & L & M & N
    H & I & J & K & L & M & N --> O & P
    O --> R & S & T & U
```

## 2. 技术描述

### 2.1 技术栈选型

- **前端框架**：React 18 + TypeScript 5
- **构建工具**：Vite 5
- **样式方案**：TailwindCSS 3.4
- **路由管理**：React Router v6
- **状态管理**：Zustand 4 (轻量级状态管理)
- **UI组件**：Headless UI + 自定义组件
- **图表库**：Recharts 2
- **图标库**：Lucide React
- **日期处理**：date-fns 3
- **导出功能**：SheetJS (xlsx) + jsPDF
- **后端**：无独立后端，前端Mock数据模拟

### 2.2 设计原则

1. **模块化架构**：按业务领域拆分模块，高内聚低耦合
2. **TypeScript优先**：全链路类型安全，避免运行时错误
3. **性能优先**：组件懒加载、列表虚拟化、合理使用memo
4. **可访问性**：支持键盘导航、语义化HTML、ARIA标签
5. **响应式设计**：Desktop-first，适配平板与移动设备
6. **可扩展性**：预留API接口层，便于后续对接真实后端

## 3. 路由定义

| 路由路径 | 页面名称 | 权限要求 |
|----------|----------|----------|
| `/dashboard` | 数据看板 | 所有登录用户 |
| `/fleet` | 机队列表 | 所有登录用户 |
| `/fleet/:id` | 飞机详情 | 所有登录用户 |
| `/fleet/life-parts` | 时寿件管理 | 维修工程师/质量经理 |
| `/fleet/flight-data` | 飞行数据录入 | 数据录入员 |
| `/maintenance/templates` | 工卡模板 | 维修工程师 |
| `/maintenance/scheduled` | 定检工卡 | 维修工程师 |
| `/maintenance/troubleshoot` | 排故工卡 | 维修工程师 |
| `/maintenance/component-history` | 部件履历 | 所有登录用户 |
| `/material/inventory` | 航材库存 | 航材管理员 |
| `/material/transactions` | 出入库记录 | 航材管理员 |
| `/material/tags` | 适航标签管理 | 航材管理员/质量经理 |
| `/airworthiness/ad-sb` | AD/SB库 | 质量经理 |
| `/airworthiness/assessment` | 影响评估 | 质量经理 |
| `/airworthiness/tracking` | 执行跟踪 | 质量经理/维修工程师 |
| `/tech-status/deferred-items` | 保留项目 | 维修工程师 |
| `/tech-status/mel-cdl` | MEL/CDL项目 | 放行人员/质量经理 |
| `/tech-status/fault-hold` | 故障保留 | 维修工程师 |
| `/tech-status/release` | 放行校验 | 放行人员 |
| `/reports` | 报表中心 | 质量经理/系统管理员 |

## 4. 类型定义

```typescript
// 飞机基本信息
interface Aircraft {
  id: string;
  registration: string;
  model: string;
  manufacturer: string;
  manufactureDate: string;
  totalFlightHours: number;
  totalCycles: number;
  status: 'airworthy' | 'maintenance' | 'grounded' | 'in-flight';
  engines: Engine[];
  propellers: Propeller[];
  lifeParts: LifePart[];
}

// 时寿件
interface LifePart {
  id: string;
  partNumber: string;
  description: string;
  serialNumber: string;
  installationDate: string;
  lifeLimitHours: number;
  lifeLimitCycles: number;
  currentHours: number;
  currentCycles: number;
  remainingHours: number;
  remainingCycles: number;
  alertLevel: 'normal' | 'warning' | 'critical';
  nextReplacementDate: string;
}

// 维修工卡
interface WorkCard {
  id: string;
  cardNumber: string;
  type: 'scheduled' | 'troubleshoot';
  aircraftId: string;
  ataChapter: string;
  title: string;
  description: string;
  status: 'draft' | 'assigned' | 'in-progress' | 'completed' | 'approved';
  priority: 'routine' | 'urgent' | 'emergency';
  steps: WorkStep[];
  partsConsumed: PartConsumption[];
  createdAt: string;
  completedAt?: string;
  performedBy?: string;
  approvedBy?: string;
}

// 航材
interface Material {
  id: string;
  partNumber: string;
  name: string;
  description: string;
  category: string;
  stockQuantity: number;
  minStockLevel: number;
  location: string;
  units: MaterialUnit[];
}

// 航材批次/序列号
interface MaterialUnit {
  id: string;
  serialNumber?: string;
  batchNumber?: string;
  receiptDate: string;
  expirationDate?: string;
  airworthinessTag: AirworthinessTag;
  status: 'available' | 'issued' | 'quarantine' | 'expired';
}

// 适航标签
interface AirworthinessTag {
  id: string;
  tagNumber: string;
  tagType: 'FAA-8130' | 'EASA-Form1' | 'CAAC' | 'Other';
  approvedAuthority: string;
  issueDate: string;
  valid: boolean;
  documentUrl: string;
}

// 适航指令
interface AirworthinessDirective {
  id: string;
  adNumber: string;
  title: string;
  issuingAuthority: string;
  issueDate: string;
  effectiveDate: string;
  complianceDeadline: string;
  applicability: string;
  affectedAircrafts: string[];
  status: 'pending' | 'in-progress' | 'completed' | 'overdue';
  priority: 'high' | 'medium' | 'low';
}

// 技术状态
interface TechStatus {
  aircraftId: string;
  deferredItems: DeferredItem[];
  melItems: MELItem[];
  faultHolds: FaultHold[];
  releaseRestrictions: string[];
}

// 放行校验结果
interface ReleaseCheckResult {
  passed: boolean;
  blockingItems: CheckItem[];
  warningItems: CheckItem[];
  infoItems: CheckItem[];
  canRelease: boolean;
}
```

## 5. 数据模型

```mermaid
erDiagram
    AIRCRAFT ||--o{ ENGINE : has
    AIRCRAFT ||--o{ PROPELLER : has
    AIRCRAFT ||--o{ LIFE_PART : has
    AIRCRAFT ||--o{ WORK_CARD : has
    AIRCRAFT ||--o{ FLIGHT_RECORD : has
    AIRCRAFT ||--o{ DEFERRED_ITEM : has
    AIRCRAFT ||--o{ MEL_ITEM : has
    AIRCRAFT ||--o{ FAULT_HOLD : has
    
    WORK_CARD ||--o{ WORK_STEP : contains
    WORK_CARD ||--o{ PART_CONSUMPTION : has
    PART_CONSUMPTION }o--|| MATERIAL_UNIT : references
    MATERIAL ||--o{ MATERIAL_UNIT : has
    MATERIAL_UNIT ||--|| AIRWORTHINESS_TAG : has
    
    AD_SB ||--o{ AD_AIRCRAFT : affects
    AIRCRAFT ||--o{ AD_AIRCRAFT : affected_by
    AD_SB ||--o{ WORK_CARD : generates
    
    AIRCRAFT {
        uuid id PK
        string registration
        string model
        date manufacture_date
        decimal total_hours
        int total_cycles
        string status
    }
    
    LIFE_PART {
        uuid id PK
        uuid aircraft_id FK
        string part_number
        string serial_number
        decimal life_limit_hours
        int life_limit_cycles
        decimal current_hours
        int current_cycles
        string alert_level
    }
    
    WORK_CARD {
        uuid id PK
        string card_number
        uuid aircraft_id FK
        string type
        string ata_chapter
        string status
        string priority
    }
    
    MATERIAL {
        uuid id PK
        string part_number
        string name
        int stock_quantity
        int min_stock_level
        string location
    }
    
    MATERIAL_UNIT {
        uuid id PK
        uuid material_id FK
        string serial_number
        string batch_number
        string status
    }
    
    AIRWORTHINESS_TAG {
        uuid id PK
        uuid material_unit_id FK
        string tag_number
        string tag_type
        boolean valid
    }
    
    AD_SB {
        uuid id PK
        string ad_number
        string title
        date compliance_deadline
        string status
    }
```

## 6. 目录结构

```
src/
├── assets/              # 静态资源
│   ├── fonts/          # 自定义字体
│   └── images/         # 图片资源
├── components/         # 公共组件
│   ├── layout/        # 布局组件 (Sidebar, Header, Layout)
│   ├── ui/            # 基础UI组件 (Button, Card, Table, Modal, Form)
│   └── charts/        # 图表组件
├── pages/              # 页面组件
│   ├── dashboard/     # 数据看板
│   ├── fleet/         # 机队管理
│   ├── maintenance/   # 维修记录
│   ├── material/      # 航材管理
│   ├── airworthiness/ # 适航指令
│   ├── tech-status/   # 技术状态
│   └── reports/       # 报表中心
├── store/              # 状态管理 (Zustand)
│   ├── aircraftStore.ts
│   ├── maintenanceStore.ts
│   ├── materialStore.ts
│   └── airworthinessStore.ts
├── types/              # TypeScript 类型定义
│   ├── aircraft.ts
│   ├── maintenance.ts
│   ├── material.ts
│   └── airworthiness.ts
├── data/               # Mock数据
│   ├── aircrafts.ts
│   ├── workCards.ts
│   ├── materials.ts
│   └── directives.ts
├── utils/              # 工具函数
│   ├── dateUtils.ts
│   ├── lifeCalculator.ts
│   ├── airworthinessChecker.ts
│   └── exportUtils.ts
├── hooks/              # 自定义Hooks
│   ├── useAlert.ts
│   ├── useTable.ts
│   └── useForm.ts
├── styles/             # 全局样式
│   └── index.css
├── App.tsx
├── main.tsx
└── vite-env.d.ts
```

## 7. 核心引擎

### 7.1 寿命计算引擎

```typescript
// 时寿件剩余寿命计算
function calculateRemainingLife(part: LifePart, flightData: FlightData): {
  remainingHours: number;
  remainingCycles: number;
  alertLevel: 'normal' | 'warning' | 'critical';
  nextReplacementDate: string;
}

// 告警级别判定规则
// - critical: 剩余寿命 < 10% 或 30天内到期
// - warning: 剩余寿命 < 30% 或 90天内到期
// - normal: 其他情况
```

### 7.2 适航校验引擎

```typescript
// 放行前自动校验
function performReleaseCheck(aircraftId: string): ReleaseCheckResult {
  // 1. 检查适航指令逾期情况
  // 2. 检查MEL/CDL项目放行限制
  // 3. 检查保留项目是否超期
  // 4. 检查时寿件是否到寿
  // 5. 检查故障保留是否影响放行
}
```

### 7.3 适航指令影响评估

```typescript
// 评估AD/SB影响范围
function assessAdImpact(ad: AirworthinessDirective, fleet: Aircraft[]): {
  affectedAircrafts: Aircraft[];
  affectedParts: LifePart[];
  estimatedWorkHours: number;
  priority: 'high' | 'medium' | 'low';
}
```
