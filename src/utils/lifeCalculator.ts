import { LifePart } from '../types/aircraft';
import { formatDate, daysUntil } from './dateUtils';
export interface LifeCalculationResult {
  remainingHours: number;
  remainingCycles: number;
  alertLevel: 'normal' | 'warning' | 'critical';
  nextReplacementDate: string;
  daysRemaining: number;
  lifePercentRemaining: number;
}

export function calculateLifePartRemaining(part: LifePart, averageHoursPerDay: number = 2.5): LifeCalculationResult {
  const remainingHours = part.lifeLimitHours - part.currentHours;
  const remainingCycles = part.lifeLimitCycles - part.currentCycles;
  
  const hoursPercent = (remainingHours / part.lifeLimitHours) * 100;
  const cyclesPercent = (remainingCycles / part.lifeLimitCycles) * 100;
  const lifePercentRemaining = Math.min(hoursPercent, cyclesPercent);
  
  const estimatedDaysRemaining = remainingHours / averageHoursPerDay;
  const nextReplacementDate = formatDate(new Date(Date.now() + estimatedDaysRemaining * 24 * 60 * 60 * 1000));
  
  const daysRemaining = daysUntil(nextReplacementDate);
  
  let alertLevel: 'normal' | 'warning' | 'critical' = 'normal';
  if (lifePercentRemaining < 10 || daysRemaining < 30) {
    alertLevel = 'critical';
  } else if (lifePercentRemaining < 30 || daysRemaining < 90) {
    alertLevel = 'warning';
  }
  
  return {
    remainingHours: Math.max(0, remainingHours),
    remainingCycles: Math.max(0, remainingCycles),
    alertLevel,
    nextReplacementDate,
    daysRemaining,
    lifePercentRemaining,
  };
}

export function updateLifePartAfterFlight(part: LifePart, flightHours: number, flightCycles: number): LifePart {
  const updatedPart = { ...part };
  updatedPart.currentHours += flightHours;
  updatedPart.currentCycles += flightCycles;
  
  const result = calculateLifePartRemaining(updatedPart);
  updatedPart.remainingHours = result.remainingHours;
  updatedPart.remainingCycles = result.remainingCycles;
  updatedPart.alertLevel = result.alertLevel;
  updatedPart.nextReplacementDate = result.nextReplacementDate;
  
  return updatedPart;
}

export function shouldReplacePart(part: LifePart): boolean {
  return part.alertLevel === 'critical' || 
         part.remainingHours <= 0 || 
         part.remainingCycles <= 0;
}

export function getAlertColor(alertLevel: 'normal' | 'warning' | 'critical'): string {
  switch (alertLevel) {
    case 'critical':
      return '#D62828';
    case 'warning':
      return '#F77F00';
    case 'normal':
      return '#38B000';
  }
}

export function getAlertBgClass(alertLevel: 'normal' | 'warning' | 'critical'): string {
  switch (alertLevel) {
    case 'critical':
      return 'bg-red-50 border-red-200';
    case 'warning':
      return 'bg-orange-50 border-orange-200';
    case 'normal':
      return 'bg-green-50 border-green-200';
  }
}

export function sortLifePartsByUrgency(parts: LifePart[]): LifePart[] {
  return [...parts].sort((a, b) => {
    const priority = { critical: 0, warning: 1, normal: 2 };
    if (priority[a.alertLevel] !== priority[b.alertLevel]) {
      return priority[a.alertLevel] - priority[b.alertLevel];
    }
    return a.remainingHours - b.remainingHours;
  });
}
