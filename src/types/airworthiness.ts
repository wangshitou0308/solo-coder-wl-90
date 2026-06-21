export interface AirworthinessDirective {
  id: string;
  adNumber: string;
  title: string;
  type: 'AD' | 'SB';
  issuingAuthority: string;
  issueDate: string;
  effectiveDate: string;
  complianceDeadline: string;
  applicability: string;
  affectedModels: string[];
  affectedAircrafts: string[];
  status: 'pending' | 'in-progress' | 'completed' | 'overdue' | 'not-applicable';
  priority: 'high' | 'medium' | 'low';
  description: string;
  complianceRequirements: string;
  workCards: string[];
  category: 'emergency' | 'recurring' | 'one-time';
  estimatedWorkHours: number;
  referenceDocuments: string[];
  completedAt?: string;
  completedBy?: string;
  notes?: string;
}

export interface ServiceBulletin {
  id: string;
  sbNumber: string;
  title: string;
  manufacturer: string;
  issueDate: string;
  modelApplicability: string;
  affectedSerialNumbers: string[];
  status: 'pending' | 'in-progress' | 'completed' | 'not-applicable';
  priority: 'mandatory' | 'recommended' | 'optional';
  description: string;
  complianceMethod: string;
  estimatedWorkHours: number;
  workCards: string[];
  completedAt?: string;
  completedBy?: string;
  isAdRelated: boolean;
  relatedAdId?: string;
}

export interface DeferredItem {
  id: string;
  aircraftId: string;
  itemNumber: string;
  description: string;
  deferralDate: string;
  dueDate: string;
  status: 'open' | 'extended' | 'closed';
  category: 'A' | 'B' | 'C' | 'D';
  deferralReason: string;
  correctiveAction: string;
  workCardId?: string;
  extendedCount: number;
  maxExtensions: number;
  createdBy: string;
  approvedBy: string;
  closedAt?: string;
  closedBy?: string;
  remarks?: string;
}

export interface MELItem {
  id: string;
  itemNumber: string;
  chapter: string;
  system: string;
  description: string;
  itemDescription: string;
  melReference: string;
  category: 'A' | 'B' | 'C' | 'D';
  repairInterval: number;
  performancePenalty?: string;
  crewProcedures?: string;
  maintenanceProcedures?: string;
  aircraftId: string;
  startDate: string;
  dateApplied: string;
  status: 'active' | 'cleared';
  workCardId?: string;
  clearedAt?: string;
  remarks?: string;
}

export interface FaultHold {
  id: string;
  aircraftId: string;
  faultNumber: string;
  description: string;
  reportedDate: string;
  reportedBy: string;
  ataChapter: string;
  severity: 'minor' | 'major' | 'critical';
  status: 'open' | 'deferred' | 'in-work' | 'resolved';
  symptoms: string;
  systemAffected: string;
  troubleshooting?: string;
  correctiveAction?: string;
  resolutionDeadline: string;
  workCardId?: string;
  deferredItemId?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  remarks?: string;
}

export interface ReleaseCheckResult {
  passed: boolean;
  canRelease: boolean;
  aircraftId: string;
  aircraftRegistration: string;
  checkDate: string;
  blockingItems: CheckItem[];
  warningItems: CheckItem[];
  infoItems: CheckItem[];
  checkedBy: string;
}

export interface CheckItem {
  id: string;
  type: 'blocking' | 'warning' | 'info';
  category: string;
  description: string;
  reference?: string;
  dueDate?: string;
}

export const adStatusLabels: Record<AirworthinessDirective['status'], string> = {
  'pending': '待执行',
  'in-progress': '执行中',
  'completed': '已完成',
  'overdue': '已逾期',
  'not-applicable': '不适用',
};

export const deferredCategoryLabels: Record<DeferredItem['category'], string> = {
  'A': 'A类 - 日历日',
  'B': 'B类 - 3天',
  'C': 'C类 - 10天',
  'D': 'D类 - 120天',
};

export const faultSeverityLabels: Record<FaultHold['severity'], string> = {
  'minor': '轻微',
  'major': '较重',
  'critical': '严重',
};
