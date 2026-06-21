import { create } from 'zustand';
import { Aircraft, FlightRecord, LifePart } from '../types/aircraft';
import { mockAircrafts, mockFlightRecords } from '../data/aircrafts';
import { updateLifePartAfterFlight, sortLifePartsByUrgency } from '../utils/lifeCalculator';

interface AircraftStore {
  aircrafts: Aircraft[];
  flightRecords: FlightRecord[];
  selectedAircraftId: string | null;
  isLoading: boolean;
  setSelectedAircraft: (id: string | null) => void;
  getAircraftById: (id: string) => Aircraft | undefined;
  addFlightRecord: (record: Omit<FlightRecord, 'id'>) => void;
  updateAircraftHours: (aircraftId: string, hours: number, cycles: number) => void;
  getCriticalLifeParts: () => LifePart[];
  getWarningLifeParts: () => LifePart[];
  getAircraftStatusCounts: () => Record<string, number>;
  searchAircrafts: (query: string) => Aircraft[];
}

export const useAircraftStore = create<AircraftStore>((set, get) => ({
  aircrafts: mockAircrafts,
  flightRecords: mockFlightRecords,
  selectedAircraftId: null,
  isLoading: false,

  setSelectedAircraft: (id) => set({ selectedAircraftId: id }),

  getAircraftById: (id) => {
    return get().aircrafts.find(a => a.id === id);
  },

  addFlightRecord: (record) => {
    const newRecord: FlightRecord = {
      ...record,
      id: `fr-${Date.now()}`,
    };
    set(state => ({
      flightRecords: [...state.flightRecords, newRecord],
    }));
    
    get().updateAircraftHours(
      record.aircraftId,
      record.flightHours,
      record.cycles
    );
  },

  updateAircraftHours: (aircraftId, hours, cycles) => {
    set(state => ({
      aircrafts: state.aircrafts.map(aircraft => {
        if (aircraft.id !== aircraftId) return aircraft;
        
        const updatedLifeParts = aircraft.lifeParts.map(part => 
          updateLifePartAfterFlight(part, hours, cycles)
        );
        
        return {
          ...aircraft,
          totalFlightHours: aircraft.totalFlightHours + hours,
          totalCycles: aircraft.totalCycles + cycles,
          engines: aircraft.engines.map(engine => ({
            ...engine,
            totalHours: engine.totalHours + hours,
            totalCycles: engine.totalCycles + cycles,
          })),
          propellers: aircraft.propellers.map(prop => ({
            ...prop,
            totalHours: prop.totalHours + hours,
            totalCycles: prop.totalCycles + cycles,
          })),
          lifeParts: updatedLifeParts,
        };
      }),
    }));
  },

  getCriticalLifeParts: () => {
    const parts: LifePart[] = [];
    get().aircrafts.forEach(aircraft => {
      aircraft.lifeParts.forEach(part => {
        if (part.alertLevel === 'critical') {
          parts.push(part);
        }
      });
    });
    return sortLifePartsByUrgency(parts);
  },

  getWarningLifeParts: () => {
    const parts: LifePart[] = [];
    get().aircrafts.forEach(aircraft => {
      aircraft.lifeParts.forEach(part => {
        if (part.alertLevel === 'warning') {
          parts.push(part);
        }
      });
    });
    return sortLifePartsByUrgency(parts);
  },

  getAircraftStatusCounts: () => {
    const counts: Record<string, number> = {
      airworthy: 0,
      maintenance: 0,
      grounded: 0,
      'in-flight': 0,
    };
    get().aircrafts.forEach(aircraft => {
      counts[aircraft.status]++;
    });
    return counts;
  },

  searchAircrafts: (query) => {
    const lowerQuery = query.toLowerCase();
    return get().aircrafts.filter(aircraft =>
      aircraft.registration.toLowerCase().includes(lowerQuery) ||
      aircraft.model.toLowerCase().includes(lowerQuery) ||
      aircraft.manufacturer.toLowerCase().includes(lowerQuery)
    );
  },
}));
