import { Aircraft } from '../types/aircraft';
import { AirworthinessDirective, DeferredItem, MELItem, FaultHold, ReleaseCheckResult, CheckItem } from '../types/airworthiness';
import { isOverdue, daysUntil, getToday } from './dateUtils';

interface CheckContext {
  aircraft: Aircraft;
  directives: AirworthinessDirective[];
  deferredItems: DeferredItem[];
  melItems: MELItem[];
  faultHolds: FaultHold[];
  checkedBy: string;
}

export function performReleaseCheck(context: CheckContext): ReleaseCheckResult {
  const blockingItems: CheckItem[] = [];
  const warningItems: CheckItem[] = [];
  const infoItems: CheckItem[] = [];
  
  checkAirworthinessDirectives(context.aircraft, context.directives, blockingItems, warningItems, infoItems);
  checkDeferredItems(context.deferredItems, blockingItems, warningItems, infoItems);
  checkMELItems(context.melItems, blockingItems, warningItems, infoItems);
  checkFaultHolds(context.faultHolds, blockingItems, warningItems, infoItems);
  checkLifeParts(context.aircraft, blockingItems, warningItems, infoItems);
  checkAircraftStatus(context.aircraft, blockingItems, warningItems, infoItems);
  
  const passed = blockingItems.length === 0;
  const canRelease = passed && context.aircraft.status === 'airworthy';
  
  return {
    passed,
    canRelease,
    aircraftId: context.aircraft.id,
    aircraftRegistration: context.aircraft.registration,
    checkDate: getToday(),
    blockingItems,
    warningItems,
    infoItems,
    checkedBy: context.checkedBy,
  };
}

function checkAirworthinessDirectives(aircraft: Aircraft, directives: AirworthinessDirective[], blockingItems: CheckItem[], warningItems: CheckItem[], infoItems: CheckItem[]): void {
  const affectedDirectives = directives.filter(
    d => d.affectedAircrafts.includes(aircraft.id) && d.status !== 'completed' && d.status !== 'not-applicable'
  );
  
  for (const directive of affectedDirectives) {
    const daysLeft = daysUntil(directive.complianceDeadline);
    const item: CheckItem = {
      id: `ad-${directive.id}`,
      category: '适航指令',
      description: `适航指令 ${directive.adNumber}: ${directive.title}`,
      reference: directive.adNumber,
      dueDate: directive.complianceDeadline,
      type: 'info',
    };
    
    if (directive.status === 'overdue' || isOverdue(directive.complianceDeadline)) {
      item.type = 'blocking';
      blockingItems.push(item);
    } else if (daysLeft <= 7) {
      item.type = 'warning';
      warningItems.push(item);
    } else {
      infoItems.push(item);
    }
  }
}

function checkDeferredItems(deferredItems: DeferredItem[], blockingItems: CheckItem[], warningItems: CheckItem[], infoItems: CheckItem[]): void {
  const openItems = deferredItems.filter(d => d.status !== 'closed');
  
  for (const item of openItems) {
    const daysLeft = daysUntil(item.dueDate);
    const checkItem: CheckItem = {
      id: `def-${item.id}`,
      category: '保留项目',
      description: `保留项目 ${item.itemNumber}: ${item.description}`,
      reference: item.itemNumber,
      dueDate: item.dueDate,
      type: 'info',
    };
    
    if (item.category === 'A' || isOverdue(item.dueDate)) {
      checkItem.type = 'blocking';
      blockingItems.push(checkItem);
    } else if (daysLeft <= 3) {
      checkItem.type = 'warning';
      warningItems.push(checkItem);
    } else {
      infoItems.push(checkItem);
    }
  }
}

function checkMELItems(melItems: MELItem[], blockingItems: CheckItem[], warningItems: CheckItem[], infoItems: CheckItem[]): void {
  const activeItems = melItems.filter(m => m.status === 'active');
  
  for (const item of activeItems) {
    const checkItem: CheckItem = {
      id: `mel-${item.id}`,
      category: 'MEL项目',
      description: `MEL ${item.itemNumber}: ${item.description}`,
      reference: item.melReference,
      type: 'warning',
    };
    
    if (item.category === 'A') {
      checkItem.type = 'blocking';
      blockingItems.push(checkItem);
    } else {
      warningItems.push(checkItem);
    }
  }
}

function checkFaultHolds(faultHolds: FaultHold[], blockingItems: CheckItem[], warningItems: CheckItem[], infoItems: CheckItem[]): void {
  const openFaults = faultHolds.filter(f => f.status !== 'resolved');
  
  for (const fault of openFaults) {
    const checkItem: CheckItem = {
      id: `fault-${fault.id}`,
      category: '故障保留',
      description: `故障 ${fault.faultNumber}: ${fault.description}`,
      reference: fault.faultNumber,
      type: 'warning',
    };
    
    if (fault.severity === 'critical') {
      checkItem.type = 'blocking';
      blockingItems.push(checkItem);
    } else if (fault.severity === 'major') {
      warningItems.push(checkItem);
    } else {
      infoItems.push(checkItem);
    }
  }
}

function checkLifeParts(aircraft: Aircraft, blockingItems: CheckItem[], warningItems: CheckItem[], infoItems: CheckItem[]): void {
  for (const part of aircraft.lifeParts) {
    if (part.alertLevel === 'critical') {
      blockingItems.push({
        id: `part-${part.id}`,
        category: '时寿件',
        description: `时寿件到期: ${part.description} (${part.partNumber})`,
        reference: part.partNumber,
        dueDate: part.nextReplacementDate,
        type: 'blocking',
      });
    } else if (part.alertLevel === 'warning') {
      warningItems.push({
        id: `part-${part.id}`,
        category: '时寿件',
        description: `时寿件即将到期: ${part.description} (${part.partNumber})`,
        reference: part.partNumber,
        dueDate: part.nextReplacementDate,
        type: 'warning',
      });
    }
  }
}

function checkAircraftStatus(aircraft: Aircraft, blockingItems: CheckItem[], warningItems: CheckItem[], infoItems: CheckItem[]): void {
  if (aircraft.status === 'grounded') {
    blockingItems.push({
      id: 'status-grounded',
      category: '飞机状态',
      description: '飞机当前处于停飞状态',
      type: 'blocking',
    });
  } else if (aircraft.status === 'maintenance') {
    warningItems.push({
      id: 'status-maintenance',
      category: '飞机状态',
      description: '飞机当前处于维修状态',
      type: 'warning',
    });
  }
}

export function assessAdImpact(ad: AirworthinessDirective, fleet: Aircraft[]): {
  affectedAircrafts: Aircraft[];
  estimatedWorkHours: number;
  priority: 'high' | 'medium' | 'low';
} {
  const affectedAircrafts = fleet.filter(
    aircraft => ad.affectedModels.includes(aircraft.model) || 
                  ad.affectedAircrafts.includes(aircraft.id)
  );
  
  let priority: 'high' | 'medium' | 'low' = 'medium';
  if (ad.category === 'emergency' || ad.priority === 'high') {
    priority = 'high';
  } else if (ad.priority === 'low') {
    priority = 'low';
  }
  
  return {
    affectedAircrafts,
    estimatedWorkHours: ad.estimatedWorkHours * affectedAircrafts.length,
    priority,
  };
}

export function checkTagValidity(expirationDate?: string): boolean {
  if (!expirationDate) return true;
  return !isOverdue(expirationDate);
}
