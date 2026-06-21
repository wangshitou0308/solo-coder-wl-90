export interface Engine {
  id: string;
  model: string;
  serialNumber: string;
  manufacturer: string;
  installationDate: string;
  totalHours: number;
  totalCycles: number;
  tsn: number;
  csn: number;
}

export interface Propeller {
  id: string;
  model: string;
  serialNumber: string;
  manufacturer: string;
  installationDate: string;
  totalHours: number;
  totalCycles: number;
}

export interface LifePart {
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
  location: string;
  ataChapter: string;
}

export interface Aircraft {
  id: string;
  registration: string;
  model: string;
  serialNumber: string;
  manufacturer: string;
  manufactureDate: string;
  totalFlightHours: number;
  totalCycles: number;
  status: 'airworthy' | 'maintenance' | 'grounded' | 'in-flight';
  engines: Engine[];
  propellers: Propeller[];
  lifeParts: LifePart[];
  flightRecords: FlightRecord[];
  operator: string;
  base: string;
  certificateExpiry: string;
  lastInspectionDate: string;
  nextInspectionDate: string;
  notes?: string;
}

export interface FlightRecord {
  id: string;
  aircraftId: string;
  date: string;
  flightNumber: string;
  departureAirport: string;
  arrivalAirport: string;
  blockHours: number;
  flightHours: number;
  cycles: number;
  pilot: string;
  remarks?: string;
}

export const statusLabels: Record<Aircraft['status'], string> = {
  'airworthy': '适航',
  'maintenance': '维修中',
  'grounded': '停飞',
  'in-flight': '飞行中',
};

export const alertLevelLabels: Record<LifePart['alertLevel'], string> = {
  'normal': '正常',
  'warning': '警告',
  'critical': '紧急',
};
