export interface AirworthinessTag {
  id: string;
  tagNumber: string;
  tagType: 'FAA-8130' | 'EASA-Form1' | 'CAAC' | 'Other';
  approvedAuthority: string;
  issueDate: string;
  expirationDate?: string;
  valid: boolean;
  documentUrl: string;
  partNumber: string;
  serialNumber?: string;
  batchNumber?: string;
}

export interface MaterialUnit {
  id: string;
  materialId: string;
  serialNumber?: string;
  batchNumber?: string;
  receiptDate: string;
  expirationDate?: string;
  airworthinessTag: AirworthinessTag;
  status: 'available' | 'issued' | 'quarantine' | 'expired' | 'installed';
  issuedDate?: string;
  issuedTo?: string;
  workCardId?: string;
  aircraftId?: string;
  supplier: string;
  invoiceNumber?: string;
  unitCost?: number;
}

export interface Material {
  id: string;
  partNumber: string;
  name: string;
  description: string;
  category: string;
  unit: string;
  unitPrice: number;
  stockQuantity: number;
  availableQuantity: number;
  minStockLevel: number;
  maxStockLevel?: number;
  reorderPoint: number;
  location: string;
  shelfLifeDays?: number;
  isSerialized: boolean;
  isBatchControlled: boolean;
  units: MaterialUnit[];
  lastReceiptDate?: string;
  lastIssueDate?: string;
  notes?: string;
}

export interface StockTransaction {
  id: string;
  materialId: string;
  materialUnitId?: string;
  type: 'receipt' | 'issue' | 'return' | 'transfer' | 'adjustment' | 'scrap';
  quantity: number;
  date: string;
  referenceNumber: string;
  workCardId?: string;
  aircraftId?: string;
  fromLocation?: string;
  toLocation?: string;
  performedBy: string;
  remarks?: string;
}

export const tagTypeLabels: Record<AirworthinessTag['tagType'], string> = {
  'FAA-8130': 'FAA 8130',
  'EASA-Form1': 'EASA Form 1',
  'CAAC': 'CAAC 批准',
  'Other': '其他',
};

export const unitStatusLabels: Record<MaterialUnit['status'], string> = {
  'available': '可用',
  'issued': '已出库',
  'quarantine': '隔离',
  'expired': '已过期',
  'installed': '已装机',
};

export const transactionTypeLabels: Record<StockTransaction['type'], string> = {
  'receipt': '入库',
  'issue': '出库',
  'return': '退还',
  'transfer': '移库',
  'adjustment': '调整',
  'scrap': '报废',
};
