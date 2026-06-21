import { create } from 'zustand';
import { AirworthinessDirective, DeferredItem, MELItem, FaultHold, ReleaseCheckResult } from '../types/airworthiness';
import { mockDirectives, mockDeferredItems, mockMELItems, mockFaultHolds } from '../data/directives';
import { performReleaseCheck as checkRelease } from '../utils/airworthinessChecker';
import { useAircraftStore } from './aircraftStore';

interface AirworthinessStore {
  directives: AirworthinessDirective[];
  deferredItems: DeferredItem[];
  melItems: MELItem[];
  faultHolds: FaultHold[];
  selectedDirectiveId: string | null;
  isLoading: boolean;
  setSelectedDirective: (id: string | null) => void;
  getDirectiveById: (id: string) => AirworthinessDirective | undefined;
  getDirectivesByStatus: (status: AirworthinessDirective['status']) => AirworthinessDirective[];
  getOverdueDirectives: () => AirworthinessDirective[];
  getPendingDirectives: () => AirworthinessDirective[];
  updateDirectiveStatus: (id: string, status: AirworthinessDirective['status'], completedBy?: string) => void;
  getDeferredItemsByAircraft: (aircraftId: string) => DeferredItem[];
  getMELItemsByAircraft: (aircraftId: string) => MELItem[];
  getFaultHoldsByAircraft: (aircraftId: string) => FaultHold[];
  addDeferredItem: (item: Omit<DeferredItem, 'id'>) => void;
  addFaultHold: (fault: Omit<FaultHold, 'id'>) => void;
  updateFaultHoldStatus: (id: string, status: FaultHold['status']) => void;
  performReleaseCheck: (aircraftId: string, checkedBy: string) => ReleaseCheckResult;
  lockAircraft: (aircraftId: string, reason: string) => void;
  getAdStats: () => Record<string, number>;
  importDirective: (directive: Omit<AirworthinessDirective, 'id' | 'status'>) => void;
}

export const useAirworthinessStore = create<AirworthinessStore>((set, get) => ({
  directives: mockDirectives,
  deferredItems: mockDeferredItems,
  melItems: mockMELItems,
  faultHolds: mockFaultHolds,
  selectedDirectiveId: null,
  isLoading: false,

  setSelectedDirective: (id) => set({ selectedDirectiveId: id }),

  getDirectiveById: (id) => {
    return get().directives.find(d => d.id === id);
  },

  getDirectivesByStatus: (status) => {
    return get().directives.filter(d => d.status === status);
  },

  getOverdueDirectives: () => {
    return get().directives.filter(d => d.status === 'overdue');
  },

  getPendingDirectives: () => {
    return get().directives.filter(d => d.status === 'pending' || d.status === 'in-progress');
  },

  updateDirectiveStatus: (id, status, completedBy) => {
    set(state => ({
      directives: state.directives.map(d => {
        if (d.id !== id) return d;
        const updates: Partial<AirworthinessDirective> = { status };
        if (status === 'completed') {
          updates.completedAt = new Date().toISOString().split('T')[0];
          updates.completedBy = completedBy;
        }
        return { ...d, ...updates };
      }),
    }));
  },

  getDeferredItemsByAircraft: (aircraftId) => {
    return get().deferredItems.filter(d => d.aircraftId === aircraftId && d.status !== 'closed');
  },

  getMELItemsByAircraft: (aircraftId) => {
    return get().melItems.filter(m => m.aircraftId === aircraftId && m.status === 'active');
  },

  getFaultHoldsByAircraft: (aircraftId) => {
    return get().faultHolds.filter(f => f.aircraftId === aircraftId && f.status !== 'resolved');
  },

  addDeferredItem: (item) => {
    const newItem: DeferredItem = {
      ...item,
      id: `def-${Date.now()}`,
    };
    set(state => ({
      deferredItems: [...state.deferredItems, newItem],
    }));
  },

  addFaultHold: (fault) => {
    const newFault: FaultHold = {
      ...fault,
      id: `fh-${Date.now()}`,
    };
    set(state => ({
      faultHolds: [...state.faultHolds, newFault],
    }));
  },

  updateFaultHoldStatus: (id, status) => {
    set(state => ({
      faultHolds: state.faultHolds.map(f => {
        if (f.id !== id) return f;
        return {
          ...f,
          status,
          resolvedAt: status === 'resolved' ? new Date().toISOString().split('T')[0] : undefined,
        };
      }),
    }));
  },

  performReleaseCheck: (aircraftId, checkedBy) => {
    const aircraft = useAircraftStore.getState().getAircraftById(aircraftId);
    if (!aircraft) {
      throw new Error('Aircraft not found');
    }
    
    const context = {
      aircraft,
      directives: get().directives,
      deferredItems: get().getDeferredItemsByAircraft(aircraftId),
      melItems: get().getMELItemsByAircraft(aircraftId),
      faultHolds: get().getFaultHoldsByAircraft(aircraftId),
      checkedBy,
    };
    
    const result = checkRelease(context);
    
    if (!result.canRelease && result.blockingItems.length > 0) {
      const hasOverdueAd = result.blockingItems.some(i => i.category === '适航指令');
      if (hasOverdueAd) {
        get().lockAircraft(aircraftId, '适航指令逾期未执行');
      }
    }
    
    return result;
  },

  lockAircraft: (aircraftId, reason) => {
    const { aircrafts } = useAircraftStore.getState();
    useAircraftStore.setState({
      aircrafts: aircrafts.map(a => {
        if (a.id !== aircraftId) return a;
        return { ...a, status: 'grounded', notes: reason };
      }),
    });
  },

  getAdStats: () => {
    const stats: Record<string, number> = {
      pending: 0,
      'in-progress': 0,
      completed: 0,
      overdue: 0,
      'not-applicable': 0,
    };
    get().directives.forEach(d => {
      stats[d.status]++;
    });
    return stats;
  },

  importDirective: (directive) => {
    const newDirective: AirworthinessDirective = {
      ...directive,
      id: `ad-${Date.now()}`,
      status: 'pending',
    };
    set(state => ({
      directives: [...state.directives, newDirective],
    }));
  },
}));
