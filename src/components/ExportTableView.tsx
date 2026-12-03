import React, { useMemo, useState } from 'react';
import { Download, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { ExportItem, ExportOverallStatus } from '../types/logistics';
import {
  downloadCsv,
  getCellBgClass,
  getExportOverallStatus,
} from '../utils/logisticsHelpers';

interface ExportTableViewProps {
  items: ExportItem[];
  initialStatusFilter?: ExportOverallStatus | 'ALL';
  onAddNew: () => void;
  onEdit: (item: ExportItem) => void;
  onDelete: (id: string) => void;
}

export const ExportTableView: React.FC<ExportTableViewProps> = ({
  items,
  initialStatusFilter = 'ALL',
  onAddNew,
  onEdit,
  onDelete,
}) => {
  const [statusFilter, setStatusFilter] = useState<ExportOverallStatus | 'ALL'>(
    initialStatusFilter,
  );
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [modeFilter, setModeFilter] = useState<'ALL' | '해상' | '항공'>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | '설비' | 'TOOL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const countries = useMemo(
    () => Array.from(new Set(items.map((i) => i.country).filter(Boolean))),
    [items],
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const status = getExportOverallStatus(item);
      if (statusFilter !== 'ALL' && status !== statusFilter) return false;
      if (countryFilter !== 'ALL' && item.country !== countryFilter) return false;
      if (modeFilter !== 'ALL' && item.transportMode !== modeFilter) return false;
      if (typeFilter === '설비' && !item.isEquipment) return false;
      if (typeFilter === 'TOOL' && !item.isTool) return false;
      if (q) {
        const text = [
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
          item.remarks,
        ]
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [items, statusFilter, countryFilter, modeFilter, typeFilter, searchQuery]);

  const totalContainers = useMemo(
    () => filteredItems.reduce((sum, item) => sum + (item.containerCount || 0), 0),
    [filteredItems],
  );

  const handleExportCsv = () => {
    const headers = [
      '순',
      '상태',
      '국가',
      '법인',
      '차종(프로젝트)',
      '사양',
      '설비',
      'TOOL',
      '자체',
      '통합',
      '화물',
      '인보이스 넘버',
      '운임조건',
      '이관리스트',
      '입고예정일(계획)',
      '입고예정일(실적)',
      '서류마감(계획)',
      '서류마감(실적)',
      '화물마감(계획)',
      '화물마감(실적)',
      '출항(계획)',
      '출항(실적)',
      '항구(계획)',
      '항구(실적)',
      '법인ETA(계획)',
      '법인ETA(실적)',
      '셋업완료(계획)',
      '셋업완료(실적)',
      '도착항',
      '해상/항공',
      '물류사',
      'VESSEL',
      '컨테이너수',
      '비고',
    ];
    const rows = filteredItems.map((i) => [
      i.seq,
      getExportOverallStatus(i),
      i.country,
      i.entity,
      i.vehicle,
      i.spec,
      i.isEquipment ? '●' : '',
      i.isTool ? '●' : '',
      i.conditionSelf ? '○' : '',
      i.conditionIntegrated ? '○' : '',
      i.cargo,
      i.invoiceNo,
      i.incoterms,
      i.transferList ? '○' : '',
      i.schedule.inboundPlan.plan,
      i.schedule.inboundPlan.actual,
      i.schedule.docClose.plan,
      i.schedule.docClose.actual,
      i.schedule.cargoClose.plan,
      i.schedule.cargoClose.actual,
      i.schedule.etd.plan,
      i.schedule.etd.actual,
      i.schedule.portEta.plan,
      i.schedule.portEta.actual,
      i.schedule.entityEta.plan,
      i.schedule.entityEta.actual,
      i.schedule.setupDone.plan,
      i.schedule.setupDone.actual,
      i.destinationPort,
      i.transportMode,
      i.forwarder,
      i.vessel,
      i.containerCount,
      i.remarks,
    ]);
    downloadCsv('26년_설비_TOOL_수출현황.csv', headers, rows);
  };

  return (
    <div className="space-y-4">
      {/* Header & Legend Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">
            26년 설비 &amp; TOOL 수출 현황 관리표
          </h1>
          {/* Color Legend matching Image 1 */}
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center rounded border border-sky-200 bg-sky-100 px-2.5 py-0.5 font-semibold text-sky-950">
              완료
            </span>
            <span className="inline-flex items-center rounded border border-amber-300 bg-amber-200 px-2.5 py-0.5 font-semibold text-amber-950">
              진행중
            </span>
            <span className="inline-flex items-center rounded border border-orange-300 bg-orange-300 px-2.5 py-0.5 font-semibold text-orange-950">
              일정 지연
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            엑셀(CSV) 저장
          </button>
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            수출 건 추가
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="인보이스, 화물, 법인, VESSEL 검색..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          {(['ALL', '완료', '진행중', '일정 지연', '대기'] as const).map((st) => (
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
              {st === 'ALL' ? '전체 상태' : st}
            </button>
          ))}
        </div>

        <select
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          aria-label="국가 선택"
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
        >
          <option value="ALL">전체 국가</option>
          {countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'ALL' | '설비' | 'TOOL')}
          aria-label="종류 선택"
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
        >
          <option value="ALL">설비/TOOL 전체</option>
          <option value="설비">설비</option>
          <option value="TOOL">TOOL</option>
        </select>

        <select
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value as 'ALL' | '해상' | '항공')}
          aria-label="운송수단 선택"
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
        >
          <option value="ALL">해상/항공 전체</option>
          <option value="해상">해상</option>
          <option value="항공">항공</option>
        </select>

        <div className="ml-auto text-xs text-slate-500 font-mono-tabular">
          표시 {filteredItems.length}건 · 컨테이너 합계 {totalContainers}대
        </div>
      </div>

      {/* High-Density Spreadsheet Grid matching Image 1 */}
      <div className="rounded-xl border border-slate-300 bg-white overflow-hidden">
        <div className="overflow-x-auto data-scroll">
          <table className="w-full border-collapse text-[11px] leading-snug">
            <thead>
              <tr className="bg-slate-200/80 text-slate-800 font-semibold text-center border-b border-slate-300">
                <th rowSpan={2} className="border-r border-slate-300 px-2 py-2 whitespace-nowrap sticky left-0 z-20 bg-slate-200 min-w-[42px]">
                  순
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 whitespace-nowrap sticky left-[42px] z-20 bg-slate-200 min-w-[68px]">
                  국가
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 whitespace-nowrap sticky left-[110px] z-20 bg-slate-200 min-w-[72px]">
                  법인
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 whitespace-nowrap min-w-[76px]">
                  차종
                  <div className="text-[10px] font-normal text-slate-600">(프로젝트)</div>
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2 py-2 whitespace-nowrap min-w-[52px]">
                  사양
                </th>
                <th colSpan={2} className="border-r border-b border-slate-300 px-2 py-1 whitespace-nowrap">
                  종류
                </th>
                <th colSpan={2} className="border-r border-b border-slate-300 px-2 py-1 whitespace-nowrap">
                  조건
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-3 py-2 whitespace-nowrap min-w-[165px]">
                  화물
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-3 py-2 whitespace-nowrap min-w-[135px]">
                  인보이스 넘버
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2 py-2 whitespace-nowrap min-w-[56px]">
                  운임조건
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2 py-2 whitespace-nowrap min-w-[56px]">
                  이관리스트
                </th>
                <th colSpan={9} className="border-r border-b border-slate-300 px-2 py-1 whitespace-nowrap">
                  일정
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 whitespace-nowrap min-w-[85px]">
                  도착항
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2 py-2 whitespace-nowrap min-w-[64px]">
                  해상 or 항공
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 whitespace-nowrap min-w-[85px]">
                  물류사
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-3 py-2 whitespace-nowrap min-w-[180px]">
                  VESSEL
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2 py-2 whitespace-nowrap min-w-[68px]">
                  법인 공유
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-3 py-2 whitespace-nowrap min-w-[150px]">
                  비고 / 통관서류
                </th>
                <th rowSpan={2} className="px-2.5 py-2 whitespace-nowrap min-w-[74px]">
                  관리
                </th>
              </tr>
              <tr className="bg-slate-100 text-slate-700 font-semibold text-center border-b border-slate-300">
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap">설비</th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap">TOOL</th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap">자체</th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap">통합</th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap min-w-[44px]">구분</th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap min-w-[88px]">
                  입고 예정일
                  <div className="text-[9px] font-normal text-slate-500">(서류마감 - 10D)</div>
                </th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap min-w-[78px]">서류마감</th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap min-w-[78px]">화물마감</th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap min-w-[86px]">출항</th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap min-w-[86px]">항구</th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap min-w-[86px]">
                  법인
                  <div className="text-[9px] font-normal text-slate-500">(ETA + 7D)</div>
                </th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap min-w-[76px]">셋업 완료 시점</th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap min-w-[68px]">셋업 일정</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-300">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={30} className="py-12 text-center text-xs text-slate-500">
                    검색 조건에 해당하는 수출 항목이 없습니다.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const s = item.schedule;
                  const stageList = [
                    s.inboundPlan,
                    s.docClose,
                    s.cargoClose,
                    s.etd,
                    s.portEta,
                    s.entityEta,
                    s.setupDone,
                    s.setupSchedule,
                  ];

                  return (
                    <React.Fragment key={item.id}>
                      {/* Plan Row (계획) */}
                      <tr className="hover:bg-slate-50/70 transition-colors border-b border-slate-200">
                        <td
                          rowSpan={2}
                          className="border-r border-slate-300 px-2 py-2 text-center font-mono-tabular font-semibold text-slate-800 sticky left-0 z-10 bg-white"
                        >
                          {item.seq}
                        </td>
                        <td
                          rowSpan={2}
                          className="border-r border-slate-300 px-2.5 py-2 text-center font-medium text-slate-900 sticky left-[42px] z-10 bg-white"
                        >
                          {item.country}
                        </td>
                        <td
                          rowSpan={2}
                          className="border-r border-slate-300 px-2.5 py-2 text-center font-medium text-slate-800 sticky left-[110px] z-10 bg-white"
                        >
                          {item.entity}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center text-slate-800">
                          {item.vehicle}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center text-slate-700">
                          {item.spec}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center text-slate-900">
                          {item.isEquipment ? '●' : ''}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center text-slate-900">
                          {item.isTool ? '●' : ''}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center text-slate-800">
                          {item.conditionSelf ? '○' : ''}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center text-slate-800">
                          {item.conditionIntegrated ? '○' : ''}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-center whitespace-pre-line text-slate-800">
                          {item.cargo}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-center font-mono-tabular text-slate-900">
                          {item.invoiceNo}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center font-medium text-slate-800">
                          {item.incoterms}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center text-slate-800">
                          {item.transferList ? '○' : ''}
                        </td>

                        {/* 구분: 계획 */}
                        <td className="border-r border-slate-300 px-2 py-1.5 text-center font-semibold text-blue-600 bg-slate-50/70">
                          계획
                        </td>

                        {!item.scheduleConfirmed ? (
                          <td
                            colSpan={8}
                            rowSpan={2}
                            className="border-r border-slate-300 px-3 py-3 text-center text-slate-500 font-medium bg-slate-50/40"
                          >
                            일정 확인 중
                          </td>
                        ) : (
                          stageList.map((st, idx) => (
                            <td
                              key={`plan-${idx}`}
                              className={`border-r border-slate-300 px-2 py-1.5 text-center font-mono-tabular whitespace-nowrap ${getCellBgClass(
                                st.state,
                              )}`}
                            >
                              {st.plan}
                            </td>
                          ))
                        )}

                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-center font-medium text-slate-800">
                          {item.destinationPort}
                        </td>
                        <td
                          rowSpan={2}
                          className={`border-r border-slate-300 px-2 py-2 text-center font-semibold ${
                            item.transportMode === '항공'
                              ? 'bg-amber-400/80 text-slate-900'
                              : item.transportMode === '해상'
                                ? 'bg-lime-300/75 text-slate-900'
                                : 'bg-white text-slate-500'
                          }`}
                        >
                          {item.transportMode}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-center text-slate-800">
                          {item.forwarder}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-left whitespace-pre-line font-mono-tabular text-[10px] text-slate-700">
                          {item.vessel}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center text-slate-700">
                          {item.entityShared}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-left text-slate-600 max-w-[200px]">
                          {item.remarks && <div className="mb-1 break-words">{item.remarks}</div>}
                          {item.country && (
                            <div className="flex flex-wrap gap-1 text-[10px]">
                              <span
                                className={
                                  item.docsChecklist.nameplatePhoto ? 'text-sky-700' : 'text-rose-600 font-semibold'
                                }
                              >
                                {item.docsChecklist.nameplatePhoto ? '✓명판' : '✕명판'}
                              </span>
                              <span className="text-slate-300">·</span>
                              <span
                                className={
                                  item.docsChecklist.manualCatalog ? 'text-sky-700' : 'text-rose-600 font-semibold'
                                }
                              >
                                {item.docsChecklist.manualCatalog ? '✓설명서' : '✕설명서'}
                              </span>
                              {item.country === '인도' && (
                                <>
                                  <span className="text-slate-300">·</span>
                                  <span
                                    className={
                                      item.docsChecklist.indiaWeightSpec ? 'text-sky-700' : 'text-rose-600 font-semibold'
                                    }
                                  >
                                    {item.docsChecklist.indiaWeightSpec ? '✓중량' : '✕중량'}
                                  </span>
                                </>
                              )}
                            </div>
                          )}
                        </td>
                        <td rowSpan={2} className="px-2 py-2 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEdit(item)}
                              title="수정"
                              className="rounded p-1.5 text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(item.id)}
                              title="삭제"
                              className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Actual Row (실적) */}
                      <tr className="hover:bg-slate-50/70 transition-colors">
                        <td className="border-r border-slate-300 px-2 py-1.5 text-center font-semibold text-rose-600 bg-slate-50/70">
                          실적
                        </td>
                        {item.scheduleConfirmed &&
                          stageList.map((st, idx) => (
                            <td
                              key={`actual-${idx}`}
                              className={`border-r border-slate-300 px-2 py-1.5 text-center font-mono-tabular whitespace-nowrap ${getCellBgClass(
                                st.state,
                              )}`}
                            >
                              {st.actual}
                            </td>
                          ))}
                      </tr>
                    </React.Fragment>
                  );
                })
              )}
            </tbody>

            {/* Footer Container Sum Row matching Image 1 */}
            <tfoot>
              <tr className="bg-amber-50 border-t-2 border-slate-300 font-bold text-slate-900 text-xs">
                <td colSpan={13} className="border-r border-slate-300 py-2.5 px-3 text-center">
                  컨테이너 합계
                </td>
                <td colSpan={17} className="py-2.5 px-4 text-left font-mono-tabular">
                  총 {totalContainers} 대 (해상 선적 기준 · 필터 적용 {filteredItems.length}건)
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
