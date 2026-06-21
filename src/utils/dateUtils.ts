import { format, parseISO, differenceInDays, addDays, isBefore, isAfter, formatDuration, intervalToDuration } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'yyyy-MM-dd');
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'yyyy-MM-dd HH:mm');
}

export function formatDateCN(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'yyyy年MM月dd日', { locale: zhCN });
}

export function daysUntil(date: string | Date): number {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return differenceInDays(d, new Date());
}

export function isOverdue(date: string | Date): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isBefore(d, new Date());
}

export function isWithinDays(date: string | Date, days: number): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const targetDate = addDays(new Date(), days);
  return isBefore(d, targetDate);
}

export function addBusinessDays(date: string | Date, days: number): Date {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return addDays(d, days);
}

export function formatDurationFromMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}小时${mins > 0 ? ` ${mins}分钟` : ''}`;
  }
  return `${mins}分钟`;
}

export function formatDurationFromHours(hours: number): string {
  if (hours < 1) {
    return `${Math.round(hours * 60)}分钟`;
  }
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return m > 0 ? `${h}小时${m}分钟` : `${h}小时`;
}

export function getRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  const now = new Date();
  const diff = intervalToDuration({ start: d, end: now });
  
  if (diff.years && diff.years > 0) return `${diff.years}年前`;
  if (diff.months && diff.months > 0) return `${diff.months}个月前`;
  if (diff.days && diff.days > 0) return `${diff.days}天前`;
  if (diff.hours && diff.hours > 0) return `${diff.hours}小时前`;
  if (diff.minutes && diff.minutes > 0) return `${diff.minutes}分钟前`;
  return '刚刚';
}

export function getToday(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function getDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function isDateInRange(date: string, startDate: string, endDate: string): boolean {
  const d = parseISO(date);
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  return (isAfter(d, start) || d.getTime() === start.getTime()) && 
         (isBefore(d, end) || d.getTime() === end.getTime());
}
