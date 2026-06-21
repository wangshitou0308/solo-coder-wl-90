import { create } from 'zustand';
import { WorkCard, WorkCardTemplate, ComponentHistory, PartConsumption } from '../types/maintenance';
import { mockWorkCards, mockWorkCardTemplates, mockComponentHistories } from '../data/workCards';

interface MaintenanceStore {
  workCards: WorkCard[];
  templates: WorkCardTemplate[];
  componentHistories: ComponentHistory[];
  selectedWorkCardId: string | null;
  isLoading: boolean;
  setSelectedWorkCard: (id: string | null) => void;
  getWorkCardById: (id: string) => WorkCard | undefined;
  getWorkCardsByAircraft: (aircraftId: string) => WorkCard[];
  getWorkCardsByStatus: (status: WorkCard['status']) => WorkCard[];
  createWorkCard: (card: Omit<WorkCard, 'id' | 'cardNumber' | 'createdAt'>) => void;
  updateWorkCardStatus: (id: string, status: WorkCard['status']) => void;
  updateWorkStep: (workCardId: string, stepId: string, completed: boolean, completedBy?: string) => void;
  addPartConsumption: (workCardId: string, consumption: Omit<PartConsumption, 'id'>) => void;
  getWorkCardStats: () => Record<string, number>;
  getComponentHistoryByPartNumber: (partNumber: string) => ComponentHistory | undefined;
}

export const useMaintenanceStore = create<MaintenanceStore>((set, get) => ({
  workCards: mockWorkCards,
  templates: mockWorkCardTemplates,
  componentHistories: mockComponentHistories,
  selectedWorkCardId: null,
  isLoading: false,

  setSelectedWorkCard: (id) => set({ selectedWorkCardId: id }),

  getWorkCardById: (id) => {
    return get().workCards.find(wc => wc.id === id);
  },

  getWorkCardsByAircraft: (aircraftId) => {
    return get().workCards.filter(wc => wc.aircraftId === aircraftId);
  },

  getWorkCardsByStatus: (status) => {
    return get().workCards.filter(wc => wc.status === status);
  },

  createWorkCard: (card) => {
    const newCard: WorkCard = {
      ...card,
      id: `wc-${Date.now()}`,
      cardNumber: `WO-${new Date().getFullYear()}-${String(get().workCards.length + 1).padStart(4, '0')}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    set(state => ({
      workCards: [...state.workCards, newCard],
    }));
  },

  updateWorkCardStatus: (id, status) => {
    set(state => ({
      workCards: state.workCards.map(card => {
        if (card.id !== id) return card;
        const updates: Partial<WorkCard> = { status };
        if (status === 'completed') {
          updates.completedAt = new Date().toISOString();
        }
        if (status === 'approved') {
          updates.approvedAt = new Date().toISOString();
        }
        return { ...card, ...updates };
      }),
    }));
  },

  updateWorkStep: (workCardId, stepId, completed, completedBy) => {
    set(state => ({
      workCards: state.workCards.map(card => {
        if (card.id !== workCardId) return card;
        return {
          ...card,
          steps: card.steps.map(step => {
            if (step.id !== stepId) return step;
            return {
              ...step,
              completed,
              completedAt: completed ? new Date().toISOString() : undefined,
              completedBy: completed ? completedBy : undefined,
            };
          }),
        };
      }),
    }));
  },

  addPartConsumption: (workCardId, consumption) => {
    const newConsumption = {
      ...consumption,
      id: `pc-${Date.now()}`,
    };
    set(state => ({
      workCards: state.workCards.map(card => {
        if (card.id !== workCardId) return card;
        return {
          ...card,
          partConsumptions: [...card.partConsumptions, newConsumption],
        };
      }),
    }));
  },

  getWorkCardStats: () => {
    const stats: Record<string, number> = {
      draft: 0,
      assigned: 0,
      'in-progress': 0,
      completed: 0,
      approved: 0,
      rejected: 0,
    };
    get().workCards.forEach(card => {
      stats[card.status]++;
    });
    return stats;
  },

  getComponentHistoryByPartNumber: (partNumber) => {
    return get().componentHistories.find(ch => ch.partNumber === partNumber);
  },
}));
