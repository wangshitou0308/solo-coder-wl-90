export interface WorkStep {
  id: string;
  stepNumber: number;
  description: string;
  required: boolean;
  completed: boolean;
  completedAt?: string;
  completedBy?: string;
  notes?: string;
  measurement?: {
    parameter: string;
    value: number;
    unit: string;
    minLimit?: number;
    maxLimit?: number;
  };
}

export interface PartConsumption {
  id: string;
  materialUnitId: string;
  partNumber: string;
  description: string;
  serialNumber?: string;
  quantity: number;
  installedOnAircraft?: boolean;
  removedPartSerial?: string;
}

export interface WorkCard {
  id: string;
  cardNumber: string;
  type: 'scheduled' | 'troubleshooting';
  aircraftId: string;
  aircraftRegistration: string;
  ataChapter: string;
  title: string;
  description: string;
  status: 'draft' | 'assigned' | 'in-progress' | 'completed' | 'approved' | 'rejected';
  priority: 'routine' | 'urgent' | 'emergency';
  steps: WorkStep[];
  partConsumptions: PartConsumption[];
  estimatedManHours: number;
  createdAt: string;
  dueDate: string;
  completedAt?: string;
  approvedAt?: string;
  assignedTo?: string;
  performedBy?: string;
  approvedBy?: string;
  relatedAdId?: string;
  faultReport?: string;
  correctiveAction?: string;
}

export interface WorkCardTemplate {
  id: string;
  name: string;
  ataChapter: string;
  type: 'scheduled' | 'troubleshoot';
  title: string;
  description: string;
  steps: Omit<WorkStep, 'id' | 'completed' | 'completedAt' | 'completedBy'>[];
  requiredParts: {
    partNumber: string;
    quantity: number;
  }[];
  estimatedHours: number;
  intervalHours?: number;
  intervalCycles?: number;
  intervalDays?: number;
}

export interface ComponentHistory {
  id: string;
  partNumber: string;
  serialNumber: string;
  description: string;
  status: 'installed' | 'removed' | 'overhauled' | 'scrapped' | 'in-stock';
  installationHistory: {
    id: string;
    aircraftId: string;
    aircraftRegistration: string;
    installationDate: string;
    removalDate?: string;
    hoursAtInstallation: number;
    cyclesAtInstallation: number;
    hoursAtRemoval?: number;
    cyclesAtRemoval?: number;
    workCardNumber?: string;
    reasonForRemoval?: string;
  }[];
  totalHours: number;
  totalCycles: number;
  currentAircraftId?: string;
}

export const workCardStatusLabels: Record<WorkCard['status'], string> = {
  'draft': '草稿',
  'assigned': '已派工',
  'in-progress': '执行中',
  'completed': '已完成',
  'approved': '已批准',
  'rejected': '已驳回',
};

export const workCardPriorityLabels: Record<WorkCard['priority'], string> = {
  'routine': '例行',
  'urgent': '紧急',
  'emergency': '特急',
};

export const workCardTypeLabels: Record<WorkCard['type'], string> = {
  'scheduled': '定检',
  'troubleshooting': '排故',
};
