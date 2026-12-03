import { CellState, ExportItem, ExportOverallStatus } from '../types/logistics';

export const PIPELINE_STAGES = [
  { key: 'inboundPlan', label: '입고 예정일', shortLabel: '입고예정' },
  { key: 'docClose', label: '서류마감', shortLabel: '서류마감' },
  { key: 'cargoClose', label: '화물마감', shortLabel: '화물마감' },
  { key: 'etd', label: '출항', shortLabel: '출항' },
  { key: 'portEta', label: '항구도착', shortLabel: '항구' },
  { key: 'entityEta', label: '법인도착', shortLabel: '법인' },
  { key: 'setupDone', label: '셋업완료', shortLabel: '셋업완료' },
] as const;

export function getExportOverallStatus(item: ExportItem): ExportOverallStatus {
  if (!item.scheduleConfirmed || (!item.country && !item.invoiceNo)) {
    return '대기';
  }
  const stages = Object.values(item.schedule);
  if (stages.some((s) => s.state === 'delayed')) {
    return '일정 지연';
  }
  // If entityEta or setupDone is completed, or all core transit stages up to entityEta are completed
  if (
    item.schedule.setupDone.state === 'completed' ||
    item.schedule.entityEta.state === 'completed'
  ) {
    return '완료';
  }
  if (stages.some((s) => s.state === 'in_progress' || s.state === 'completed')) {
    return '진행중';
  }
  return '대기';
}

export function getCurrentPipelineStageIndex(item: ExportItem): number {
  const keys = PIPELINE_STAGES.map((s) => s.key);
  let lastCompleted = -1;
  let activeIndex = -1;

  for (let i = 0; i < keys.length; i++) {
    const st = item.schedule[keys[i]].state;
    if (st === 'in_progress' || st === 'delayed') {
      activeIndex = i;
      break;
    }
    if (st === 'completed') {
      lastCompleted = i;
    }
  }

  if (activeIndex !== -1) return activeIndex;
  if (lastCompleted !== -1) return Math.min(lastCompleted, keys.length - 1);
  return 0;
}

export function getCellBgClass(state: CellState): string {
  switch (state) {
    case 'completed':
      return 'bg-sky-100/90 text-sky-950';
    case 'in_progress':
      return 'bg-amber-200/85 text-amber-950 font-medium';
    case 'delayed':
      return 'bg-orange-300/90 text-orange-950 font-semibold';
    default:
      return 'bg-white text-slate-700';
  }
}

export function formatCurrency(amount: number | null | undefined, currency: string): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return '-';
  const symbol =
    currency === 'CNY' ? '¥' : currency === 'EUR' ? '€' : currency === 'USD' ? '$' : currency === 'JPY' ? '¥' : '₩';
  return `${symbol} ${amount.toLocaleString('ko-KR', {
    minimumFractionDigits: currency === 'KRW' ? 0 : 2,
    maximumFractionDigits: currency === 'KRW' ? 0 : 2,
  })}`;
}

export function formatKrw(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return '-';
  return amount.toLocaleString('ko-KR');
}

export function formatUsd(amount: number): string {
  return `$ ${amount.toLocaleString('en-US')}`;
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number | boolean | null | undefined)[][]) {
  const escape = (val: string | number | boolean | null | undefined) => {
    const str = String(val ?? '').replace(/\r?\n/g, ' ');
    if (str.includes(',') || str.includes('"')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent =
    '\uFEFF' +
    [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
