import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  CellState,
  CurrencyCode,
  ExportItem,
  FreightQuote,
  ImportItem,
  ScheduleStage,
  TransportMode,
} from '../types/logistics';
import { PIPELINE_STAGES } from '../utils/logisticsHelpers';

interface ExportModalProps {
  initialItem: ExportItem | null;
  nextSeq: number;
  onClose: () => void;
  onSave: (item: ExportItem) => void;
}

const emptyStage = (): ScheduleStage => ({ plan: '', actual: '', state: 'none' });

export const ExportFormModal: React.FC<ExportModalProps> = ({
  initialItem,
  nextSeq,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState<ExportItem>(
    initialItem ?? {
      id: `exp-${Date.now()}`,
      seq: nextSeq,
      country: '',
      entity: '',
      vehicle: '',
      spec: '',
      isEquipment: true,
      isTool: false,
      conditionSelf: false,
      conditionIntegrated: true,
      cargo: '',
      invoiceNo: `DSCKS-2026`,
      incoterms: 'FOB',
      transferList: true,
      schedule: {
        inboundPlan: emptyStage(),
        docClose: emptyStage(),
        cargoClose: emptyStage(),
        etd: emptyStage(),
        portEta: emptyStage(),
        entityEta: emptyStage(),
        setupDone: emptyStage(),
        setupSchedule: emptyStage(),
      },
      destinationPort: '',
      transportMode: '해상',
      forwarder: '현대글로비스',
      vessel: '',
      entityShared: '',
      remarks: '',
      containerCount: 1,
      docsChecklist: {
        nameplatePhoto: false,
        manualCatalog: false,
        indiaWeightSpec: false,
      },
      scheduleConfirmed: true,
      updatedAt: new Date().toISOString(),
    },
  );

  const updateStage = (
    key: keyof ExportItem['schedule'],
    field: keyof ScheduleStage,
    value: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        [key]: {
          ...prev.schedule[key],
          [field]: value,
        },
      },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...form, updatedAt: new Date().toISOString() });
  };

  const allStages: { key: keyof ExportItem['schedule']; label: string }[] = [
    ...PIPELINE_STAGES.map((s) => ({ key: s.key as keyof ExportItem['schedule'], label: s.label })),
    { key: 'setupSchedule', label: '셋업 일정' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl bg-white border border-slate-200 shadow-xl data-scroll">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">
            {initialItem ? `수출 현황 수정 (#${form.seq})` : `신규 수출 설비·TOOL 등록 (#${form.seq})`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5 text-xs">
          {/* Basic Info */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-medium text-slate-600 mb-1">순번</label>
              <input
                type="number"
                value={form.seq}
                onChange={(e) => setForm({ ...form, seq: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">국가</label>
              <input
                type="text"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                placeholder="예: 튀르키예, 인도, 미국"
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">법인</label>
              <input
                type="text"
                value={form.entity}
                onChange={(e) => setForm({ ...form, entity: e.target.value })}
                placeholder="예: 이즈밋, 뱅갈로, 서배너"
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">차종 (프로젝트) / 사양</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={form.vehicle}
                  onChange={(e) => setForm({ ...form, vehicle: e.target.value })}
                  placeholder="BC4t"
                  className="w-1/2 rounded-lg border border-slate-200 px-2 py-1.5"
                />
                <input
                  type="text"
                  value={form.spec}
                  onChange={(e) => setForm({ ...form, spec: e.target.value })}
                  placeholder="5DR"
                  className="w-1/2 rounded-lg border border-slate-200 px-2 py-1.5"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-medium text-slate-600 mb-1">인보이스 넘버</label>
              <input
                type="text"
                value={form.invoiceNo}
                onChange={(e) => setForm({ ...form, invoiceNo: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">운임조건 / 도착항 / 운송수단</label>
              <div className="flex gap-1.5">
                <select
                  value={form.incoterms}
                  onChange={(e) => setForm({ ...form, incoterms: e.target.value })}
                  className="w-1/3 rounded-lg border border-slate-200 px-2 py-1.5"
                >
                  {['FOB', 'EXW', 'CIF', 'DAP', 'DDP', '-'].map((inc) => (
                    <option key={inc} value={inc}>
                      {inc}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={form.destinationPort}
                  onChange={(e) => setForm({ ...form, destinationPort: e.target.value })}
                  placeholder="EVYAP"
                  className="w-1/3 rounded-lg border border-slate-200 px-2 py-1.5"
                />
                <select
                  value={form.transportMode}
                  onChange={(e) =>
                    setForm({ ...form, transportMode: e.target.value as TransportMode })
                  }
                  className="w-1/3 rounded-lg border border-slate-200 px-2 py-1.5"
                >
                  <option value="해상">해상</option>
                  <option value="항공">항공</option>
                  <option value="">미정</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">물류사 / 컨테이너 수</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={form.forwarder}
                  onChange={(e) => setForm({ ...form, forwarder: e.target.value })}
                  placeholder="현대글로비스"
                  className="w-2/3 rounded-lg border border-slate-200 px-2.5 py-1.5"
                />
                <input
                  type="number"
                  min={0}
                  value={form.containerCount}
                  onChange={(e) => setForm({ ...form, containerCount: Number(e.target.value) })}
                  className="w-1/3 rounded-lg border border-slate-200 px-2 py-1.5 font-mono-tabular"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-600 mb-1">화물 내용</label>
              <textarea
                rows={2}
                value={form.cargo}
                onChange={(e) => setForm({ ...form, cargo: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">VESSEL / 비고</label>
              <div className="space-y-1.5">
                <input
                  type="text"
                  value={form.vessel}
                  onChange={(e) => setForm({ ...form, vessel: e.target.value })}
                  placeholder="선박명 (예: MSC MIRJA GT646W)"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono-tabular"
                />
                <input
                  type="text"
                  value={form.remarks}
                  onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                  placeholder="비고 사항"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
                />
              </div>
            </div>
          </div>

          {/* Checkboxes */}
          <div className="flex flex-wrap items-center gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <label className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.isEquipment}
                onChange={(e) => setForm({ ...form, isEquipment: e.target.checked })}
              />
              설비 (●)
            </label>
            <label className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.isTool}
                onChange={(e) => setForm({ ...form, isTool: e.target.checked })}
              />
              TOOL (●)
            </label>
            <label className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.conditionSelf}
                onChange={(e) => setForm({ ...form, conditionSelf: e.target.checked })}
              />
              자체 (○)
            </label>
            <label className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.conditionIntegrated}
                onChange={(e) => setForm({ ...form, conditionIntegrated: e.target.checked })}
              />
              통합 (○)
            </label>
            <label className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.scheduleConfirmed}
                onChange={(e) => setForm({ ...form, scheduleConfirmed: e.target.checked })}
              />
              일정 확정
            </label>

            <span className="text-slate-300">|</span>

            <label className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.docsChecklist.nameplatePhoto}
                onChange={(e) =>
                  setForm({
                    ...form,
                    docsChecklist: { ...form.docsChecklist, nameplatePhoto: e.target.checked },
                  })
                }
              />
              명판사진 구비
            </label>
            <label className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.docsChecklist.manualCatalog}
                onChange={(e) =>
                  setForm({
                    ...form,
                    docsChecklist: { ...form.docsChecklist, manualCatalog: e.target.checked },
                  })
                }
              />
              설비설명서 구비
            </label>
            <label className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.docsChecklist.indiaWeightSpec}
                onChange={(e) =>
                  setForm({
                    ...form,
                    docsChecklist: { ...form.docsChecklist, indiaWeightSpec: e.target.checked },
                  })
                }
              />
              인도 순/총중량 기재
            </label>
          </div>

          {/* 8-Stage Schedule Grid */}
          {form.scheduleConfirmed && (
            <div>
              <div className="font-semibold text-slate-800 mb-2">
                일정 관리 (계획 / 실적 / 셀 상태 색상)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {allStages.map(({ key, label }) => {
                  const st = form.schedule[key];
                  return (
                    <div key={key} className="rounded-lg border border-slate-200 p-2.5 space-y-1.5 bg-slate-50/40">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800">{label}</span>
                        <select
                          value={st.state}
                          onChange={(e) => updateStage(key, 'state', e.target.value as CellState)}
                          className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px]"
                        >
                          <option value="none">미정/기본</option>
                          <option value="completed">완료 (파랑)</option>
                          <option value="in_progress">진행중 (노랑)</option>
                          <option value="delayed">일정지연 (주황)</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={st.plan}
                          onChange={(e) => updateStage(key, 'plan', e.target.value)}
                          placeholder="계획 (예: 12/4)"
                          className="rounded border border-slate-200 bg-white px-2 py-1 font-mono-tabular text-blue-700"
                        />
                        <input
                          type="text"
                          value={st.actual}
                          onChange={(e) => updateStage(key, 'actual', e.target.value)}
                          placeholder="실적 (예: 대기중)"
                          className="rounded border border-slate-200 bg-white px-2 py-1 font-mono-tabular text-rose-700"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              저장하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ImportModalProps {
  initialItem: ImportItem | null;
  nextSeq: number;
  onClose: () => void;
  onSave: (item: ImportItem) => void;
}

export const ImportFormModal: React.FC<ImportModalProps> = ({
  initialItem,
  nextSeq,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState<ImportItem>(
    initialItem ?? {
      id: `imp-${Date.now()}`,
      seq: nextSeq,
      country: '',
      entity: '',
      vehicle: '',
      spec: '',
      category: '설비',
      invoiceNo: 'DSCIMP-26',
      incoterms: 'FOB',
      transferList: true,
      schedule: {
        etd: emptyStage(),
        arrival: emptyStage(),
        customs: emptyStage(),
        entity: emptyStage(),
      },
      port: '인천항',
      transportMode: '해상',
      packing: '',
      currency: 'CNY',
      foreignAmount: 0,
      exchangeRate: 195,
      krwAmount: 0,
      vat: 0,
      logisticsCost: 0,
      totalAncillary: 0,
      remarks: '',
      updatedAt: new Date().toISOString(),
    },
  );

  const recalcCurrency = (foreignAmount: number, exchangeRate: number | null) => {
    const krw = exchangeRate ? Math.round(foreignAmount * exchangeRate) : null;
    setForm((prev) => ({
      ...prev,
      foreignAmount,
      exchangeRate,
      krwAmount: krw,
    }));
  };

  const recalcAncillary = (vat: number | null, logisticsCost: number | null) => {
    const total = (vat ?? 0) + (logisticsCost ?? 0);
    setForm((prev) => ({
      ...prev,
      vat,
      logisticsCost,
      totalAncillary: total > 0 ? total : null,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...form, updatedAt: new Date().toISOString() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-white border border-slate-200 shadow-xl data-scroll">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">
            {initialItem ? `수입 현황 수정 (#${form.seq})` : `신규 수입 설비·TOOL 등록 (#${form.seq})`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-medium text-slate-600 mb-1">순번</label>
              <input
                type="number"
                value={form.seq}
                onChange={(e) => setForm({ ...form, seq: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">국가</label>
              <input
                type="text"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">법인</label>
              <input
                type="text"
                value={form.entity}
                onChange={(e) => setForm({ ...form, entity: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">종류</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as ImportItem['category'] })
                }
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
              >
                <option value="설비">설비</option>
                <option value="TOOL">TOOL</option>
                <option value="설비/TOOL">설비/TOOL</option>
                <option value="-">-</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-medium text-slate-600 mb-1">차종 / 사양</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={form.vehicle}
                  onChange={(e) => setForm({ ...form, vehicle: e.target.value })}
                  placeholder="NX4e"
                  className="w-1/2 rounded-lg border border-slate-200 px-2 py-1.5"
                />
                <input
                  type="text"
                  value={form.spec}
                  onChange={(e) => setForm({ ...form, spec: e.target.value })}
                  placeholder="FRM"
                  className="w-1/2 rounded-lg border border-slate-200 px-2 py-1.5"
                />
              </div>
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">인보이스 / 운임조건</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={form.invoiceNo}
                  onChange={(e) => setForm({ ...form, invoiceNo: e.target.value })}
                  className="w-2/3 rounded-lg border border-slate-200 px-2 py-1.5 font-mono-tabular"
                />
                <input
                  type="text"
                  value={form.incoterms}
                  onChange={(e) => setForm({ ...form, incoterms: e.target.value })}
                  className="w-1/3 rounded-lg border border-slate-200 px-2 py-1.5"
                />
              </div>
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">도착항 / 운송</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={form.port}
                  onChange={(e) => setForm({ ...form, port: e.target.value })}
                  className="w-1/2 rounded-lg border border-slate-200 px-2 py-1.5"
                />
                <select
                  value={form.transportMode}
                  onChange={(e) =>
                    setForm({ ...form, transportMode: e.target.value as TransportMode })
                  }
                  className="w-1/2 rounded-lg border border-slate-200 px-2 py-1.5"
                >
                  <option value="해상">해상</option>
                  <option value="항공">항공</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">패킹 (Packing)</label>
              <input
                type="text"
                value={form.packing}
                onChange={(e) => setForm({ ...form, packing: e.target.value })}
                placeholder="40HQ * 1 대 (14 BOXES)"
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono-tabular"
              />
            </div>
          </div>

          {/* Cost & Auto KRW Conversion */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div>
              <label className="block font-medium text-slate-600 mb-1">통화</label>
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value as CurrencyCode })}
                className="w-full rounded border border-slate-200 bg-white px-2 py-1.5"
              >
                <option value="CNY">CNY (¥)</option>
                <option value="EUR">EUR (€)</option>
                <option value="USD">USD ($)</option>
                <option value="JPY">JPY (¥)</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">외화 금액</label>
              <input
                type="number"
                step="0.01"
                value={form.foreignAmount}
                onChange={(e) => recalcCurrency(Number(e.target.value), form.exchangeRate)}
                className="w-full rounded border border-slate-200 bg-white px-2 py-1.5 font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">환율</label>
              <input
                type="number"
                step="0.01"
                value={form.exchangeRate ?? ''}
                onChange={(e) =>
                  recalcCurrency(
                    form.foreignAmount,
                    e.target.value ? Number(e.target.value) : null,
                  )
                }
                className="w-full rounded border border-slate-200 bg-white px-2 py-1.5 font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">원화 (자동)</label>
              <input
                type="number"
                value={form.krwAmount ?? ''}
                onChange={(e) =>
                  setForm({ ...form, krwAmount: e.target.value ? Number(e.target.value) : null })
                }
                className="w-full rounded border border-slate-200 bg-white px-2 py-1.5 font-mono-tabular font-semibold"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">부가가치세(원)</label>
              <input
                type="number"
                value={form.vat ?? ''}
                onChange={(e) =>
                  recalcAncillary(
                    e.target.value ? Number(e.target.value) : null,
                    form.logisticsCost,
                  )
                }
                className="w-full rounded border border-slate-200 bg-white px-2 py-1.5 font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">물류비(원)</label>
              <input
                type="number"
                value={form.logisticsCost ?? ''}
                onChange={(e) =>
                  recalcAncillary(form.vat, e.target.value ? Number(e.target.value) : null)
                }
                className="w-full rounded border border-slate-200 bg-white px-2 py-1.5 font-mono-tabular"
              />
            </div>
          </div>

          {/* 4-Stage Schedule */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {(
              [
                ['etd', '출항'],
                ['arrival', '도착'],
                ['customs', '통관일'],
                ['entity', '법인'],
              ] as const
            ).map(([key, label]) => {
              const st = form.schedule[key];
              return (
                <div key={key} className="rounded-lg border border-slate-200 p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">{label}</span>
                    <select
                      value={st.state}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          schedule: {
                            ...form.schedule,
                            [key]: { ...st, state: e.target.value as CellState },
                          },
                        })
                      }
                      className="rounded border border-slate-200 px-1 py-0.5 text-[11px]"
                    >
                      <option value="none">미정</option>
                      <option value="completed">완료</option>
                      <option value="in_progress">진행중</option>
                      <option value="delayed">지연</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={st.plan}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        schedule: {
                          ...form.schedule,
                          [key]: { ...st, plan: e.target.value },
                        },
                      })
                    }
                    placeholder="계획"
                    className="w-full rounded border border-slate-200 px-2 py-1 font-mono-tabular text-blue-700"
                  />
                  <input
                    type="text"
                    value={st.actual}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        schedule: {
                          ...form.schedule,
                          [key]: { ...st, actual: e.target.value },
                        },
                      })
                    }
                    placeholder="실적"
                    className="w-full rounded border border-slate-200 px-2 py-1 font-mono-tabular text-rose-700"
                  />
                </div>
              );
            })}
          </div>

          <div>
            <label className="block font-medium text-slate-600 mb-1">비고 (입고항목 · 입고지)</label>
            <textarea
              rows={3}
              value={form.remarks}
              onChange={(e) => setForm({ ...form, remarks: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              저장하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface FreightModalProps {
  initialItem: FreightQuote | null;
  nextSeq: number;
  onClose: () => void;
  onSave: (item: FreightQuote) => void;
}

export const FreightFormModal: React.FC<FreightModalProps> = ({
  initialItem,
  nextSeq,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState<FreightQuote>(
    initialItem ?? {
      id: `fr-${Date.now()}`,
      seq: nextSeq,
      country: '',
      entity: '',
      port: '',
      q1Rate: 0,
      q2Rate: 0,
      q3Rate: 0,
      q4Rate: 0,
      guaranteedLeadTimeDays: 30,
      guaranteedLeadTimeLabel: '출항 + 30',
      forwarder: '현대글로비스',
      remarks: '',
    },
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...form,
      guaranteedLeadTimeLabel: `출항 + ${form.guaranteedLeadTimeDays}`,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-xl rounded-xl bg-white border border-slate-200 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">
            {initialItem ? `해상운임 수정 (#${form.seq})` : `신규 노선 운임 등록 (#${form.seq})`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-medium text-slate-600 mb-1">순번</label>
              <input
                type="number"
                value={form.seq}
                onChange={(e) => setForm({ ...form, seq: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">국가</label>
              <input
                type="text"
                required
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">법인</label>
              <input
                type="text"
                required
                value={form.entity}
                onChange={(e) => setForm({ ...form, entity: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">항구</label>
              <input
                type="text"
                required
                value={form.port}
                onChange={(e) => setForm({ ...form, port: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono-tabular"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-medium text-slate-600 mb-1">1분기 ($)</label>
              <input
                type="number"
                value={form.q1Rate}
                onChange={(e) => setForm({ ...form, q1Rate: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">2분기 ($)</label>
              <input
                type="number"
                value={form.q2Rate}
                onChange={(e) => setForm({ ...form, q2Rate: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">3분기 ($)</label>
              <input
                type="number"
                value={form.q3Rate}
                onChange={(e) => setForm({ ...form, q3Rate: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-medium text-rose-700 mb-1">4분기 ($)</label>
              <input
                type="number"
                value={form.q4Rate}
                onChange={(e) => setForm({ ...form, q4Rate: Number(e.target.value) })}
                className="w-full rounded-lg border border-rose-300 bg-rose-50/40 px-2.5 py-1.5 font-mono-tabular font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-medium text-slate-600 mb-1">보장 L/TIME (일)</label>
              <input
                type="number"
                value={form.guaranteedLeadTimeDays}
                onChange={(e) =>
                  setForm({ ...form, guaranteedLeadTimeDays: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">물류사</label>
              <input
                type="text"
                value={form.forwarder}
                onChange={(e) => setForm({ ...form, forwarder: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">비고</label>
              <input
                type="text"
                value={form.remarks}
                onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              저장하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
