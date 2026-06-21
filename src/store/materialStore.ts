import { create } from 'zustand';
import { Material, StockTransaction, MaterialUnit } from '../types/material';
import { mockMaterials, mockStockTransactions } from '../data/materials';
import { checkTagValidity } from '../utils/airworthinessChecker';

interface MaterialStore {
  materials: Material[];
  transactions: StockTransaction[];
  selectedMaterialId: string | null;
  isLoading: boolean;
  setSelectedMaterial: (id: string | null) => void;
  getMaterialById: (id: string) => Material | undefined;
  getMaterialByPartNumber: (partNumber: string) => Material | undefined;
  getLowStockMaterials: () => Material[];
  getExpiredTags: () => MaterialUnit[];
  searchMaterials: (query: string) => Material[];
  issueMaterial: (materialId: string, unitId: string, workCardId: string, aircraftId: string, issuedTo: string) => void;
  receiveMaterial: (materialId: string, unit: Omit<MaterialUnit, 'id' | 'materialId' | 'status'>) => void;
  returnMaterial: (materialId: string, unitId: string, remarks?: string) => void;
  getTransactionStats: () => Record<string, number>;
}

export const useMaterialStore = create<MaterialStore>((set, get) => ({
  materials: mockMaterials,
  transactions: mockStockTransactions,
  selectedMaterialId: null,
  isLoading: false,

  setSelectedMaterial: (id) => set({ selectedMaterialId: id }),

  getMaterialById: (id) => {
    return get().materials.find(m => m.id === id);
  },

  getMaterialByPartNumber: (partNumber) => {
    return get().materials.find(m => m.partNumber === partNumber);
  },

  getLowStockMaterials: () => {
    return get().materials.filter(m => m.availableQuantity <= m.minStockLevel);
  },

  getExpiredTags: () => {
    const expiredUnits: MaterialUnit[] = [];
    get().materials.forEach(material => {
      material.units.forEach(unit => {
        if (!checkTagValidity(unit.airworthinessTag.expirationDate)) {
          expiredUnits.push(unit);
        }
      });
    });
    return expiredUnits;
  },

  searchMaterials: (query) => {
    const lowerQuery = query.toLowerCase();
    return get().materials.filter(m =>
      m.partNumber.toLowerCase().includes(lowerQuery) ||
      m.name.toLowerCase().includes(lowerQuery) ||
      m.description.toLowerCase().includes(lowerQuery) ||
      m.category.toLowerCase().includes(lowerQuery)
    );
  },

  issueMaterial: (materialId, unitId, workCardId, aircraftId, issuedTo) => {
    const today = new Date().toISOString().split('T')[0];
    
    set(state => ({
      materials: state.materials.map(material => {
        if (material.id !== materialId) return material;
        return {
          ...material,
          availableQuantity: material.availableQuantity - 1,
          lastIssueDate: today,
          units: material.units.map(unit => {
            if (unit.id !== unitId) return unit;
            return {
              ...unit,
              status: 'installed' as const,
              issuedDate: today,
              issuedTo,
              workCardId,
              aircraftId,
            };
          }),
        };
      }),
      transactions: [
        ...state.transactions,
        {
          id: `st-${Date.now()}`,
          materialId,
          materialUnitId: unitId,
          type: 'issue' as const,
          quantity: 1,
          date: today,
          referenceNumber: workCardId,
          workCardId,
          aircraftId,
          performedBy: issuedTo,
          remarks: '工卡领用',
        },
      ],
    }));
  },

  receiveMaterial: (materialId, unit) => {
    const today = new Date().toISOString().split('T')[0];
    const newUnit: MaterialUnit = {
      ...unit,
      id: `mu-${Date.now()}`,
      materialId,
      status: 'available',
    };
    
    set(state => ({
      materials: state.materials.map(material => {
        if (material.id !== materialId) return material;
        return {
          ...material,
          stockQuantity: material.stockQuantity + 1,
          availableQuantity: material.availableQuantity + 1,
          lastReceiptDate: today,
          units: [...material.units, newUnit],
        };
      }),
      transactions: [
        ...state.transactions,
        {
          id: `st-${Date.now()}`,
          materialId,
          materialUnitId: newUnit.id,
          type: 'receipt' as const,
          quantity: 1,
          date: today,
          referenceNumber: unit.invoiceNumber || 'MANUAL',
          performedBy: '系统',
          remarks: '入库',
        },
      ],
    }));
  },

  returnMaterial: (materialId, unitId, remarks) => {
    const today = new Date().toISOString().split('T')[0];
    
    set(state => ({
      materials: state.materials.map(material => {
        if (material.id !== materialId) return material;
        return {
          ...material,
          availableQuantity: material.availableQuantity + 1,
          units: material.units.map(unit => {
            if (unit.id !== unitId) return unit;
            return {
              ...unit,
              status: 'available' as const,
              issuedDate: undefined,
              issuedTo: undefined,
              workCardId: undefined,
              aircraftId: undefined,
            };
          }),
        };
      }),
      transactions: [
        ...state.transactions,
        {
          id: `st-${Date.now()}`,
          materialId,
          materialUnitId: unitId,
          type: 'return' as const,
          quantity: 1,
          date: today,
          referenceNumber: 'RETURN',
          performedBy: '系统',
          remarks: remarks || '退还',
        },
      ],
    }));
  },

  getTransactionStats: () => {
    const stats: Record<string, number> = {
      receipt: 0,
      issue: 0,
      return: 0,
      transfer: 0,
      adjustment: 0,
      scrap: 0,
    };
    get().transactions.forEach(t => {
      stats[t.type]++;
    });
    return stats;
  },
}));
