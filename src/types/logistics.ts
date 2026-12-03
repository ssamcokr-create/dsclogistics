export type CellState = 'completed' | 'in_progress' | 'delayed' | 'none';

export type ExportOverallStatus = '완료' | '진행중' | '일정 지연' | '대기';

export type TransportMode = '해상' | '항공' | '';

export interface ScheduleStage {
  plan: string;
  actual: string;
  state: CellState;
}

export interface ExportSchedule {
  inboundPlan: ScheduleStage; // 입고 예정일 (서류마감 - 10D)
  docClose: ScheduleStage; // 서류마감
  cargoClose: ScheduleStage; // 화물마감
  etd: ScheduleStage; // 출항
  portEta: ScheduleStage; // 항구
  entityEta: ScheduleStage; // 법인 (ETA + 7D)
  setupDone: ScheduleStage; // 셋업 완료 시점
  setupSchedule: ScheduleStage; // 셋업 일정
}

export interface DocsChecklist {
  nameplatePhoto: boolean; // 설비별 본체 및 명판사진
  manualCatalog: boolean; // 인보이스 항목별 설명서/카탈로그
  indiaWeightSpec: boolean; // 인도법인 품목별 순중량/총중량 기재
}

export interface ExportItem {
  id: string;
  seq: number;
  country: string;
  entity: string;
  vehicle: string;
  spec: string;
  isEquipment: boolean;
  isTool: boolean;
  conditionSelf: boolean;
  conditionIntegrated: boolean;
  cargo: string;
  invoiceNo: string;
  incoterms: string;
  transferList: boolean;
  schedule: ExportSchedule;
  destinationPort: string;
  transportMode: TransportMode;
  forwarder: string;
  vessel: string;
  entityShared: string;
  remarks: string;
  containerCount: number;
  docsChecklist: DocsChecklist;
  scheduleConfirmed: boolean; // true unless "일정 확인 중"
  updatedAt: string;
}

export interface ImportSchedule {
  etd: ScheduleStage; // 출항
  arrival: ScheduleStage; // 도착
  customs: ScheduleStage; // 통관비/통관
  entity: ScheduleStage; // 법인
}

export type CurrencyCode = 'CNY' | 'EUR' | 'USD' | 'JPY';

export interface ImportItem {
  id: string;
  seq: number;
  country: string;
  entity: string;
  vehicle: string;
  spec: string;
  category: '설비' | 'TOOL' | '설비/TOOL' | '-';
  invoiceNo: string;
  incoterms: string;
  transferList: boolean;
  schedule: ImportSchedule;
  port: string;
  transportMode: TransportMode;
  packing: string;
  currency: CurrencyCode;
  foreignAmount: number;
  exchangeRate: number | null;
  krwAmount: number | null;
  vat: number | null;
  logisticsCost: number | null;
  totalAncillary: number | null;
  remarks: string;
  updatedAt: string;
}

export interface FreightQuote {
  id: string;
  seq: number;
  country: string;
  entity: string;
  port: string;
  q1Rate: number;
  q2Rate: number;
  q3Rate: number;
  q4Rate: number;
  guaranteedLeadTimeDays: number;
  guaranteedLeadTimeLabel: string;
  forwarder: string;
  remarks: string;
}

export interface RfqStandard {
  id: string;
  country: string;
  entity: string;
  port: string;
  conditionType: 'CIF' | 'DAP';
  generalDays: number;
  guaranteeDays: number;
  incotermRule: string;
  specialNote: string;
}

export type ActiveTab = 'dashboard' | 'export' | 'import' | 'freight';
