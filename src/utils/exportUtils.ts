import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import { formatDate } from './dateUtils';

export interface ExportColumn<T> {
  key: keyof T | string;
  title: string;
  width?: number;
  formatter?: (value: any, row: T) => string;
}

export function exportToExcel<T>(
  data: T[],
  columns: ExportColumn<T>[],
  fileName: string,
  sheetName: string = 'Sheet1'
): void {
  const formattedData = data.map(row => {
    const formattedRow: Record<string, any> = {};
    columns.forEach(col => {
      const key = col.key as string;
      const value = row[col.key as keyof T];
      formattedRow[col.title] = col.formatter ? col.formatter(value, row) : value;
    });
    return formattedRow;
  });

  const ws = XLSX.utils.json_to_sheet(formattedData);
  
  const colWidths = columns.map(col => ({
    wch: col.width || 15
  }));
  ws['!cols'] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, `${fileName}_${formatDate(new Date())}.xlsx`);
}

export function exportToPDF(
  title: string,
  content: string | string[],
  fileName: string
): void {
  const doc = new jsPDF();
  
  doc.setFontSize(16);
  doc.text(title, 20, 20);
  
  doc.setFontSize(10);
  doc.text(`生成日期: ${formatDate(new Date())}`, 20, 30);
  
  doc.setFontSize(12);
  const lines = Array.isArray(content) ? content : content.split('\n');
  let y = 45;
  
  lines.forEach(line => {
    if (y > 280) {
      doc.addPage();
      y = 20;
    }
    doc.text(line, 20, y);
    y += 8;
  });
  
  doc.save(`${fileName}_${formatDate(new Date())}.pdf`);
}

export function generateLifePartsReport(aircraft: any, lifeParts: any[]): string[] {
  const lines: string[] = [];
  lines.push(`航空器时控件清单`);
  lines.push(`=====================================`);
  lines.push(`注册号: ${aircraft.registration}`);
  lines.push(`机型: ${aircraft.model}`);
  lines.push(`总飞行小时: ${aircraft.totalFlightHours.toFixed(1)}`);
  lines.push(`总循环: ${aircraft.totalCycles}`);
  lines.push(``);
  lines.push(`时控件清单:`);
  lines.push(`-------------------------------------`);
  
  lifeParts.forEach((part, index) => {
    lines.push(`${index + 1}. ${part.description}`);
    lines.push(`   件号: ${part.partNumber}`);
    lines.push(`   序号: ${part.serialNumber}`);
    lines.push(`   寿命限制: ${part.lifeLimitHours}小时 / ${part.lifeLimitCycles}循环`);
    lines.push(`   当前: ${part.currentHours.toFixed(1)}小时 / ${part.currentCycles}循环`);
    lines.push(`   剩余: ${part.remainingHours.toFixed(1)}小时 / ${part.remainingCycles}循环`);
    lines.push(`   状态: ${part.alertLevel === 'critical' ? '紧急' : part.alertLevel === 'warning' ? '警告' : '正常'}`);
    lines.push(`   预计更换日期: ${part.nextReplacementDate}`);
    lines.push(`-------------------------------------`);
  });
  
  return lines;
}

export function generateADComplianceReport(aircrafts: any[], directives: any[]): string[] {
  const lines: string[] = [];
  lines.push(`适航指令符合性报告`);
  lines.push(`=====================================`);
  lines.push(`报告日期: ${formatDate(new Date())}`);
  lines.push(``);
  lines.push(`适航指令执行状态:`);
  lines.push(`-------------------------------------`);
  
  directives.forEach((ad, index) => {
    lines.push(`${index + 1}. ${ad.adNumber} - ${ad.title}`);
    lines.push(`   发布机构: ${ad.issuingAuthority}`);
    lines.push(`   发布日期: ${ad.issueDate}`);
    lines.push(`   生效日期: ${ad.effectiveDate}`);
    lines.push(`   合规截止日期: ${ad.complianceDeadline}`);
    lines.push(`   优先级: ${ad.priority === 'high' ? '高' : ad.priority === 'medium' ? '中' : '低'}`);
    lines.push(`   状态: ${getStatusText(ad.status)}`);
    lines.push(`   受影响飞机: ${ad.affectedAircrafts.length}架`);
    if (ad.completedAt) {
      lines.push(`   完成日期: ${ad.completedAt}`);
      lines.push(`   完成人: ${ad.completedBy}`);
    }
    lines.push(`-------------------------------------`);
  });
  
  lines.push(``);
  lines.push(`机队合规性统计:`);
  lines.push(`-------------------------------------`);
  const completed = directives.filter(d => d.status === 'completed').length;
  const inProgress = directives.filter(d => d.status === 'in-progress').length;
  const pending = directives.filter(d => d.status === 'pending').length;
  const overdue = directives.filter(d => d.status === 'overdue').length;
  
  lines.push(`总适航指令数: ${directives.length}`);
  lines.push(`已完成: ${completed}`);
  lines.push(`执行中: ${inProgress}`);
  lines.push(`待执行: ${pending}`);
  lines.push(`已逾期: ${overdue}`);
  lines.push(`合规率: ${((completed / directives.length) * 100).toFixed(1)}%`);
  
  return lines;
}

function getStatusText(status: string): string {
  const statusMap: Record<string, string> = {
    'pending': '待执行',
    'in-progress': '执行中',
    'completed': '已完成',
    'overdue': '已逾期',
    'not-applicable': '不适用',
  };
  return statusMap[status] || status;
}

export function generateMaintenanceReport(workCards: any[], dateRange: { start: string; end: string }): string[] {
  const lines: string[] = [];
  lines.push(`维修统计报告`);
  lines.push(`=====================================`);
  lines.push(`报告期间: ${dateRange.start} 至 ${dateRange.end}`);
  lines.push(``);
  
  const totalCards = workCards.length;
  const completedCards = workCards.filter(c => c.status === 'completed' || c.status === 'approved').length;
  const totalHours = workCards.reduce((sum, card) => {
    const hours = card.steps?.length ? card.steps.length * 0.5 : 2;
    return sum + hours;
  }, 0);
  
  lines.push(`总工卡数: ${totalCards}`);
  lines.push(`已完成工卡数: ${completedCards}`);
  lines.push(`完成率: ${((completedCards / totalCards) * 100).toFixed(1)}%`);
  lines.push(`估计总工时: ${totalHours.toFixed(1)}小时`);
  lines.push(``);
  
  const typeStats: Record<string, number> = {};
  workCards.forEach(card => {
    const type = card.type === 'scheduled' ? '定检' : '排故';
    typeStats[type] = (typeStats[type] || 0) + 1;
  });
  
  lines.push(`工卡类型统计:`);
  Object.entries(typeStats).forEach(([type, count]) => {
    lines.push(`  ${type}: ${count}张`);
  });
  lines.push(``);
  
  const ataStats: Record<string, number> = {};
  workCards.forEach(card => {
    const chapter = card.ataChapter?.split('-')[0] || '未知';
    ataStats[chapter] = (ataStats[chapter] || 0) + 1;
  });
  
  lines.push(`ATA章节统计:`);
  Object.entries(ataStats)
    .sort((a, b) => b[1] - a[1])
    .forEach(([chapter, count]) => {
      lines.push(`  ATA ${chapter}: ${count}项`);
    });
  
  return lines;
}
