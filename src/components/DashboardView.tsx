import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  Filter,
  Package,
  Plane,
  Search,
  Ship,
} from 'lucide-react';
import { ExportItem, ExportOverallStatus } from '../types/logistics';
import {
  getCurrentPipelineStageIndex,
  getExportOverallStatus,
  PIPELINE_STAGES,
} from '../utils/logisticsHelpers';

interface DashboardViewProps {
  exportItems: ExportItem[];
  onEditExport: (item: ExportItem) => void;
  onNavigateToTable: (statusFilter?: ExportOverallStatus | 'ALL') => void;
  onToggleDocCheck: (id: string, field: 'nameplatePhoto' | 'manualCatalog' | 'indiaWeightSpec') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  exportItems,
  onEditExport,
  onNavigateToTable,
  onToggleDocCheck,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [selectedStageIdx, setSelectedStageIdx] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<ExportOverallStatus | 'ALL'>('ALL');
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [modeFilter, setModeFilter] = useState<'ALL' | '해상' | '항공'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const kstTimeString = useMemo(() => {
    return new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(now);
  }, [now]);

  const enrichedItems = useMemo(() => {
    return exportItems.map((item) => ({
      item,
      status: getExportOverallStatus(item),
      stageIdx: getCurrentPipelineStageIndex(item),
    }));
  }, [exportItems]);

  const metrics = useMemo(() => {
    const activeCases = enrichedItems.filter((e) => e.item.country || e.item.invoiceNo);
    const total = enrichedItems.length;
    const completed = enrichedItems.filter((e) => e.status === '완료').length;
    const inProgress = enrichedItems.filter((e) => e.status === '진행중').length;
    const delayed = enrichedItems.filter((e) => e.status === '일정 지연').length;
    const pending = enrichedItems.filter((e) => e.status === '대기').length;
    const seaCount = activeCases.filter((e) => e.item.transportMode === '해상').length;
    const airCount = activeCases.filter((e) => e.item.transportMode === '항공').length;
    const equipCount = enrichedItems.filter((e) => e.item.isEquipment).length;
    const toolCount = enrichedItems.filter((e) => e.item.isTool).length;
    const totalContainers = enrichedItems.reduce((acc, e) => acc + (e.item.containerCount || 0), 0);

    return {
      total,
      activeCount: activeCases.length,
      completed,
      inProgress,
      delayed,
      pending,
      seaCount,
      airCount,
      equipCount,
      toolCount,
      totalContainers,
    };
  }, [enrichedItems]);

  const stageCounts = useMemo(() => {
    return PIPELINE_STAGES.map((stage, idx) => {
      const itemsInStage = enrichedItems.filter(
        ({ item, stageIdx }) => (item.country || item.invoiceNo) && stageIdx === idx,
      );
      const delayedInStage = itemsInStage.filter((e) => e.status === '일정 지연').length;
      return {
        ...stage,
        idx,
        count: itemsInStage.length,
        delayedCount: delayedInStage,
      };
    });
  }, [enrichedItems]);

  const countryBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { country: string; total: number; completed: number; inProgress: number; delayed: number }
    >();
    enrichedItems.forEach(({ item, status }) => {
      if (!item.country) return;
      const existing = map.get(item.country) ?? {
        country: item.country,
        total: 0,
        completed: 0,
        inProgress: 0,
        delayed: 0,
      };
      existing.total += 1;
      if (status === '완료') existing.completed += 1;
      else if (status === '진행중') existing.inProgress += 1;
      else if (status === '일정 지연') existing.delayed += 1;
      map.set(item.country, existing);
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [enrichedItems]);

  const countries = useMemo(() => {
    return Array.from(new Set(exportItems.map((i) => i.country).filter(Boolean)));
  }, [exportItems]);

  const delayedItems = useMemo(() => {
    return enrichedItems.filter((e) => e.status === '일정 지연');
  }, [enrichedItems]);

  const docAlertItems = useMemo(() => {
    return enrichedItems.filter(({ item, status }) => {
      if (!item.country || status === '완료') return false;
      const missingBasic = !item.docsChecklist.nameplatePhoto || !item.docsChecklist.manualCatalog;
      const missingIndiaWeight = item.country === '인도' && !item.docsChecklist.indiaWeightSpec;
      return missingBasic || missingIndiaWeight;
    });
  }, [enrichedItems]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedItems.filter(({ item, status, stageIdx }) => {
      if (statusFilter !== 'ALL' && status !== statusFilter) return false;
      if (countryFilter !== 'ALL' && item.country !== countryFilter) return false;
      if (modeFilter !== 'ALL' && item.transportMode !== modeFilter) return false;
      if (selectedStageIdx !== null && stageIdx !== selectedStageIdx) return false;
      if (q) {
        const haystack = [
          item.seq,
          item.country,
          item.entity,
          item.vehicle,
          item.spec,
          item.cargo,
          item.invoiceNo,
          item.destinationPort,
          item.forwarder,
          item.vessel,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [enrichedItems, statusFilter, countryFilter, modeFilter, selectedStageIdx, searchQuery]);

  const statusTextStyle = (status: ExportOverallStatus) => {
    switch (status) {
      case '완료':
        return 'bg-sky-50 text-sky-800 border-sky-200';
      case '진행중':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case '일정 지연':
        return 'bg-orange-50 text-orange-800 border-orange-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Overview Header Strip */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            26년 설비 &amp; TOOL 수출 실시간 현황
          </h1>
          <p className="mt-1 text-xs text-slate-500 flex flex-wrap items-center gap-2">
            <span>관리표 연동 실시간 집계</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-slate-700">{kstTimeString} (KST)</span>
            <span aria-hidden="true">·</span>
            <span>총 컨테이너 {metrics.totalContainers}대</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateToTable(statusFilter === 'ALL' ? undefined : statusFilter)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <span>전체 관리표 열기</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 4-Column KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 rounded-xl border border-slate-200 bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => {
            setStatusFilter('ALL');
            setSelectedStageIdx(null);
          }}
          className={`p-5 text-left transition-colors hover:bg-slate-50 ${
            statusFilter === 'ALL' && selectedStageIdx === null ? 'bg-slate-50/70' : ''
          }`}
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>총 수출 관리 건수</span>
            <Package className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono-tabular">{metrics.total}건</span>
            <span className="text-xs text-slate-500 font-mono-tabular">
              (확정 {metrics.activeCount} / 미정 {metrics.pending})
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 flex items-center gap-2 font-mono-tabular">
            <span>설비 {metrics.equipCount}</span>
            <span aria-hidden="true">·</span>
            <span>TOOL {metrics.toolCount}</span>
            <span aria-hidden="true">·</span>
            <span>컨테이너 {metrics.totalContainers}</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === '완료' ? 'ALL' : '완료')}
          className={`p-5 text-left transition-colors hover:bg-sky-50/40 ${
            statusFilter === '완료' ? 'bg-sky-50/60' : ''
          }`}
        >
          <div className="flex items-center justify-between text-xs font-medium text-sky-700">
            <span>운송 · 도착 완료</span>
            <CheckCircle2 className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono-tabular">
              {metrics.completed}건
            </span>
            <span className="text-xs font-medium text-sky-700 font-mono-tabular">
              {metrics.activeCount > 0 ? Math.round((metrics.completed / metrics.activeCount) * 100) : 0}%
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500">법인 입고 및 셋업 완료 기준</div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === '진행중' ? 'ALL' : '진행중')}
          className={`p-5 text-left transition-colors hover:bg-amber-50/40 ${
            statusFilter === '진행중' ? 'bg-amber-50/60' : ''
          }`}
        >
          <div className="flex items-center justify-between text-xs font-medium text-amber-700">
            <span>선적 · 운송 진행중</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono-tabular">
              {metrics.inProgress}건
            </span>
            <span className="text-xs text-slate-500 font-mono-tabular">
              해상 {metrics.seaCount} / 항공 {metrics.airCount}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500">선적 대기 및 해상/항공 이동 중</div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === '일정 지연' ? 'ALL' : '일정 지연')}
          className={`p-5 text-left transition-colors hover:bg-orange-50/40 ${
            statusFilter === '일정 지연' ? 'bg-orange-50/60' : ''
          }`}
        >
          <div className="flex items-center justify-between text-xs font-medium text-orange-700">
            <span>일정 지연 주의</span>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-orange-700 font-mono-tabular">
              {metrics.delayed}건
            </span>
            <span className="text-xs text-orange-700 font-medium">
              {metrics.delayed > 0 ? 'ETD/ETA 변동 발생' : '지연 건 없음'}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500">클릭하여 지연 건만 즉시 조회</div>
        </button>
      </div>

      {/* Live 7-Stage Pipeline Tracker */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              공정 단계별 실시간 파이프라인
            </h2>
            <p className="text-xs text-slate-500">
              단계를 클릭하면 해당 단계에 머물러 있는 수출 건을 아래 목록에서 바로 확인할 수 있습니다.
            </p>
          </div>
          {selectedStageIdx !== null && (
            <button
              type="button"
              onClick={() => setSelectedStageIdx(null)}
              className="text-xs font-medium text-blue-700 hover:underline self-start sm:self-auto"
            >
              단계 필터 해제
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {stageCounts.map((st) => {
            const isSelected = selectedStageIdx === st.idx;
            return (
              <button
                key={st.key}
                type="button"
                onClick={() => setSelectedStageIdx(isSelected ? null : st.idx)}
                className={`rounded-lg border p-3 text-left transition-all ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600'
                    : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                  <span className="font-mono-tabular">0{st.idx + 1}</span>
                  {st.delayedCount > 0 && (
                    <span className="text-orange-700 font-semibold font-mono-tabular">
                      지연 {st.delayedCount}
                    </span>
                  )}
                </div>
                <div className="mt-1 text-xs font-semibold text-slate-800 whitespace-nowrap truncate">
                  {st.label}
                </div>
                <div className="mt-2 text-lg font-bold text-slate-900 font-mono-tabular">
                  {st.count}
                  <span className="ml-0.5 text-xs font-normal text-slate-500">건</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2-Column Analytics & Alerts Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Country & Mode Distribution */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-900">국가별 수출 현황 분포</h2>
              <span className="text-xs text-slate-500 font-mono-tabular">
                확정 {metrics.activeCount}건 기준
              </span>
            </div>

            <div className="space-y-3.5">
              {countryBreakdown.map((row) => {
                const pct = metrics.activeCount > 0 ? Math.round((row.total / metrics.activeCount) * 100) : 0;
                return (
                  <button
                    key={row.country}
                    type="button"
                    onClick={() =>
                      setCountryFilter(countryFilter === row.country ? 'ALL' : row.country)
                    }
                    className={`w-full text-left rounded-lg p-2 -mx-2 transition-colors hover:bg-slate-50 ${
                      countryFilter === row.country ? 'bg-blue-50/60' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-slate-800">{row.country}</span>
                      <span className="text-slate-500 font-mono-tabular">
                        {row.total}건 ({pct}%) · 완료 {row.completed} / 진행 {row.inProgress}
                        {row.delayed > 0 ? ` / 지연 ${row.delayed}` : ''}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
                      {row.completed > 0 && (
                        <div
                          className="bg-sky-500 h-full"
                          style={{ width: `${(row.completed / row.total) * 100}%` }}
                        />
                      )}
                      {row.inProgress > 0 && (
                        <div
                          className="bg-amber-400 h-full"
                          style={{ width: `${(row.inProgress / row.total) * 100}%` }}
                        />
                      )}
                      {row.delayed > 0 && (
                        <div
                          className="bg-orange-500 h-full"
                          style={{ width: `${(row.delayed / row.total) * 100}%` }}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
              <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                <Ship className="h-3.5 w-3.5 text-emerald-600" />
                해상 운송
              </span>
              <span className="font-bold text-slate-900 font-mono-tabular">{metrics.seaCount}건</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
              <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                <Plane className="h-3.5 w-3.5 text-amber-600" />
                항공 운송
              </span>
              <span className="font-bold text-slate-900 font-mono-tabular">{metrics.airCount}건</span>
            </div>
          </div>
        </section>

        {/* Right: Delays & Mandatory Customs Checklist */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              실시간 지연 경보 및 통관 필수서류 점검
            </h2>
            <span className="text-xs text-slate-500 font-mono-tabular">
              지연 {delayedItems.length}건 · 서류미비 {docAlertItems.length}건
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
            {/* Delayed Shipments */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-800 mb-2.5">
                <AlertTriangle className="h-3.5 w-3.5 text-orange-600" />
                <span>일정 변동 / 지연 모니터링</span>
              </div>
              {delayedItems.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">현재 일정 지연 건이 없습니다.</p>
              ) : (
                <div className="space-y-2">
                  {delayedItems.map(({ item }) => {
                    const delayedStage = Object.entries(item.schedule).find(
                      ([, val]) => val.state === 'delayed',
                    );
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onEditExport(item)}
                        className="w-full rounded-md border border-orange-200 bg-white p-2.5 text-left hover:border-orange-300 transition-colors"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-900">
                            #{item.seq} {item.country} {item.entity} ({item.vehicle})
                          </span>
                          <span className="font-mono-tabular text-[11px] text-orange-700 font-semibold">
                            {delayedStage ? delayedStage[1].plan : '변동'}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-slate-600 truncate">
                          {item.invoiceNo} · {item.cargo.replace(/\n/g, ' ')}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Customs Checklist Alerts (Images 6 & 7) */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 mb-2.5">
                <FileCheck2 className="h-3.5 w-3.5 text-blue-600" />
                <span>발송 전 통관·중량 필수 체크 (미비 건)</span>
              </div>
              {docAlertItems.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  진행중 모든 건의 필수 통관서류가 구비되었습니다.
                </p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1 data-scroll">
                  {docAlertItems.map(({ item }) => (
                    <div
                      key={item.id}
                      className="rounded-md border border-slate-200 bg-white p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-semibold text-slate-900">
                          #{item.seq} {item.country} {item.entity}
                        </span>
                        <span className="font-mono-tabular text-[11px] text-slate-500">
                          {item.invoiceNo}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => onToggleDocCheck(item.id, 'nameplatePhoto')}
                          className={`rounded px-2 py-0.5 text-[11px] font-medium border transition-colors ${
                            item.docsChecklist.nameplatePhoto
                              ? 'bg-sky-50 border-sky-200 text-sky-800'
                              : 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                          }`}
                        >
                          {item.docsChecklist.nameplatePhoto ? '✓ 명판사진' : '✕ 명판사진'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleDocCheck(item.id, 'manualCatalog')}
                          className={`rounded px-2 py-0.5 text-[11px] font-medium border transition-colors ${
                            item.docsChecklist.manualCatalog
                              ? 'bg-sky-50 border-sky-200 text-sky-800'
                              : 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                          }`}
                        >
                          {item.docsChecklist.manualCatalog ? '✓ 설비설명서' : '✕ 설비설명서'}
                        </button>
                        {item.country === '인도' && (
                          <button
                            type="button"
                            onClick={() => onToggleDocCheck(item.id, 'indiaWeightSpec')}
                            className={`rounded px-2 py-0.5 text-[11px] font-medium border transition-colors ${
                              item.docsChecklist.indiaWeightSpec
                                ? 'bg-sky-50 border-sky-200 text-sky-800'
                                : 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                            }`}
                          >
                            {item.docsChecklist.indiaWeightSpec ? '✓ 순/총중량' : '✕ 인도 순/총중량'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Live Shipment Feed Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900">실시간 수출 설비·TOOL 트래킹</h2>
            <span className="text-xs text-slate-500 font-mono-tabular">
              ({filteredList.length}건 표시)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="인보이스, 화물, 선박명 검색..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500 w-52"
              />
            </div>

            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
              {(['ALL', '완료', '진행중', '일정 지연'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st === 'ALL' ? '전체' : st}
                </button>
              ))}
            </div>

            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              aria-label="국가 필터"
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">전체 국가</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as 'ALL' | '해상' | '항공')}
              aria-label="운송수단 필터"
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">해상/항공 전체</option>
              <option value="해상">해상</option>
              <option value="항공">항공</option>
            </select>

            {(statusFilter !== 'ALL' ||
              countryFilter !== 'ALL' ||
              modeFilter !== 'ALL' ||
              selectedStageIdx !== null ||
              searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('ALL');
                  setCountryFilter('ALL');
                  setModeFilter('ALL');
                  setSelectedStageIdx(null);
                  setSearchQuery('');
                }}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                <Filter className="h-3 w-3" />
                초기화
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto data-scroll">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-600 font-semibold">
                <th className="py-2.5 px-3 whitespace-nowrap">순</th>
                <th className="py-2.5 px-3 whitespace-nowrap">상태</th>
                <th className="py-2.5 px-3 whitespace-nowrap">국가 / 법인</th>
                <th className="py-2.5 px-3 whitespace-nowrap">차종 · 사양</th>
                <th className="py-2.5 px-3 whitespace-nowrap">화물 / 인보이스</th>
                <th className="py-2.5 px-3 whitespace-nowrap">실시간 공정 진행</th>
                <th className="py-2.5 px-3 whitespace-nowrap">출항 → 법인 ETA</th>
                <th className="py-2.5 px-3 whitespace-nowrap">도착항 / 운송 / 물류사</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-500">
                    조건에 일치하는 수출 건이 없습니다.
                  </td>
                </tr>
              ) : (
                filteredList.map(({ item, status, stageIdx }) => {
                  const stageInfo = PIPELINE_STAGES[stageIdx];
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 font-mono-tabular font-semibold text-slate-700">
                        {item.seq}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block rounded border px-2 py-0.5 text-[11px] font-semibold ${statusTextStyle(
                            status,
                          )}`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{item.country || '미정'}</div>
                        <div className="text-[11px] text-slate-500">{item.entity || '-'}</div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="font-medium text-slate-800">
                          {item.vehicle || '-'} {item.spec && item.spec !== '-' ? `· ${item.spec}` : ''}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {[item.isEquipment && '설비', item.isTool && 'TOOL'].filter(Boolean).join(' + ') ||
                            '자재/제품'}
                        </div>
                      </td>
                      <td className="py-3 px-3 max-w-[230px]">
                        <div className="font-medium text-slate-900 truncate" title={item.cargo}>
                          {item.cargo ? item.cargo.replace(/\n/g, ' ') : '일정 확인 중'}
                        </div>
                        <div className="text-[11px] font-mono-tabular text-slate-500 truncate">
                          {item.invoiceNo || '-'} {item.incoterms ? `(${item.incoterms})` : ''}
                        </div>
                      </td>
                      <td className="py-3 px-3 min-w-[165px]">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-medium text-slate-700">
                            {item.scheduleConfirmed ? stageInfo.shortLabel : '일정 확인중'}
                          </span>
                          <span className="font-mono-tabular text-slate-400">
                            {item.scheduleConfirmed ? `${stageIdx + 1}/7` : '-'}
                          </span>
                        </div>
                        <div className="grid grid-cols-7 gap-1">
                          {PIPELINE_STAGES.map((st, idx) => {
                            const cellState = item.schedule[st.key].state;
                            let barColor = 'bg-slate-200';
                            if (cellState === 'completed') barColor = 'bg-sky-500';
                            else if (cellState === 'in_progress') barColor = 'bg-amber-400';
                            else if (cellState === 'delayed') barColor = 'bg-orange-500';
                            else if (idx < stageIdx) barColor = 'bg-sky-300';
                            return <div key={st.key} className={`h-1.5 rounded-xs ${barColor}`} />;
                          })}
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-mono-tabular">
                        <div className="text-slate-800">
                          출항: {item.schedule.etd.actual || item.schedule.etd.plan || '-'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          법인: {item.schedule.entityEta.actual || item.schedule.entityEta.plan || '-'}
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 font-medium text-slate-800">
                          <span>{item.destinationPort || '-'}</span>
                          {item.transportMode && (
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                item.transportMode === '항공'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {item.transportMode}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate max-w-[170px]" title={item.vessel}>
                          {item.forwarder || '-'}
                          {item.vessel ? ` · ${item.vessel.split('\n')[0]}` : ''}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onEditExport(item)}
                          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                        >
                          수정
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
