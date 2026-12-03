import React, { useMemo, useState } from 'react';
import { Download, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { CurrencyCode, ImportItem } from '../types/logistics';
import {
  downloadCsv,
  formatCurrency,
  formatKrw,
  getCellBgClass,
} from '../utils/logisticsHelpers';

interface ImportTableViewProps {
  items: ImportItem[];
  onAddNew: () => void;
  onEdit: (item: ImportItem) => void;
  onDelete: (id: string) => void;
}

export const ImportTableView: React.FC<ImportTableViewProps> = ({
  items,
  onAddNew,
  onEdit,
  onDelete,
}) => {
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [currencyFilter, setCurrencyFilter] = useState<CurrencyCode | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const countries = useMemo(
    () => Array.from(new Set(items.map((i) => i.country).filter(Boolean))),
    [items],
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (countryFilter !== 'ALL' && item.country !== countryFilter) return false;
      if (currencyFilter !== 'ALL' && item.currency !== currencyFilter) return false;
      if (q) {
        const text = [
          item.seq,
          item.country,
          item.entity,
          item.vehicle,
          item.invoiceNo,
          item.packing,
          item.remarks,
        ]
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [items, countryFilter, currencyFilter, searchQuery]);

  const totals = useMemo(() => {
    return filteredItems.reduce(
      (acc, item) => {
        acc.krwAmount += item.krwAmount ?? 0;
        acc.vat += item.vat ?? 0;
        acc.logisticsCost += item.logisticsCost ?? 0;
        acc.totalAncillary += item.totalAncillary ?? 0;
        return acc;
      },
      { krwAmount: 0, vat: 0, logisticsCost: 0, totalAncillary: 0 },
    );
  }, [filteredItems]);

  const handleExportCsv = () => {
    const headers = [
      '순',
      '국가',
      '법인',
      '차종(프로젝트)',
      '사양',
      '종류',
      '인보이스 넘버',
      '운임조건',
      '이관리스트',
      '출항(계획)',
      '출항(실적)',
      '도착(계획)',
      '도착(실적)',
      '통관(계획)',
      '통관(실적)',
      '법인(계획)',
      '법인(실적)',
      '항구',
      '해상/항공',
      '패킹',
      '통화',
      '외화',
      '환율',
      '원화(₩)',
      '부가가치세',
      '물류비',
      '부대비용합계',
      '비고',
    ];
    const rows = filteredItems.map((i) => [
      i.seq,
      i.country,
      i.entity,
      i.vehicle,
      i.spec,
      i.category,
      i.invoiceNo,
      i.incoterms,
      i.transferList ? '○' : '',
      i.schedule.etd.plan,
      i.schedule.etd.actual,
      i.schedule.arrival.plan,
      i.schedule.arrival.actual,
      i.schedule.customs.plan,
      i.schedule.customs.actual,
      i.schedule.entity.plan,
      i.schedule.entity.actual,
      i.port,
      i.transportMode,
      i.packing,
      i.currency,
      i.foreignAmount,
      i.exchangeRate,
      i.krwAmount,
      i.vat,
      i.logisticsCost,
      i.totalAncillary,
      i.remarks,
    ]);
    downloadCsv('설비_TOOL_수입현황.csv', headers, rows);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">
            설비 &amp; TOOL 수입 현황 관리표
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            외화·환율 자동 원화 환산 및 부가가치세·물류비 부대비용 통합 관리
          </p>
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
            수입 건 추가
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
            placeholder="품목, 입고지, 패킹, 인보이스 검색..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          aria-label="수입 국가 필터"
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
          value={currencyFilter}
          onChange={(e) => setCurrencyFilter(e.target.value as CurrencyCode | 'ALL')}
          aria-label="통화 필터"
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
        >
          <option value="ALL">전체 통화</option>
          <option value="CNY">CNY (¥)</option>
          <option value="EUR">EUR (€)</option>
          <option value="USD">USD ($)</option>
          <option value="JPY">JPY (¥)</option>
        </select>

        <div className="ml-auto text-xs text-slate-500 font-mono-tabular">
          총 {filteredItems.length}건 · 원화 합계 ₩{formatKrw(totals.krwAmount)}
        </div>
      </div>

      {/* Import Spreadsheet Table matching Image 2 */}
      <div className="rounded-xl border border-slate-300 bg-white overflow-hidden">
        <div className="overflow-x-auto data-scroll">
          <table className="w-full border-collapse text-[11px] leading-snug">
            <thead>
              <tr className="bg-slate-200/80 text-slate-800 font-semibold text-center border-b border-slate-300">
                <th rowSpan={2} className="border-r border-slate-300 px-2 py-2 whitespace-nowrap min-w-[40px]">
                  순
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 whitespace-nowrap min-w-[60px]">
                  국가
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 whitespace-nowrap min-w-[68px]">
                  법인
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 whitespace-nowrap min-w-[74px]">
                  차종
                  <div className="text-[10px] font-normal text-slate-600">(프로젝트)</div>
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2 py-2 whitespace-nowrap min-w-[48px]">
                  사양
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2 py-2 whitespace-nowrap min-w-[64px]">
                  종류
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 whitespace-nowrap min-w-[115px]">
                  인보이스 넘버
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2 py-2 whitespace-nowrap min-w-[56px]">
                  운임조건
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2 py-2 whitespace-nowrap min-w-[56px]">
                  이관리스트
                </th>
                <th colSpan={5} className="border-r border-b border-slate-300 px-2 py-1 whitespace-nowrap">
                  일정
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2 py-2 whitespace-nowrap min-w-[64px]">
                  항구
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2 py-2 whitespace-nowrap min-w-[64px]">
                  해상 or 항공
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 whitespace-nowrap min-w-[140px]">
                  패킹
                </th>
                <th colSpan={3} className="border-r border-b border-slate-300 px-2 py-1 whitespace-nowrap">
                  비용
                </th>
                <th colSpan={3} className="border-r border-b border-slate-300 px-2 py-1 whitespace-nowrap">
                  부대비용 (원)
                </th>
                <th rowSpan={2} className="border-r border-slate-300 px-3 py-2 whitespace-nowrap min-w-[180px]">
                  비고 (입고항목 · 입고지)
                </th>
                <th rowSpan={2} className="px-2 py-2 whitespace-nowrap min-w-[68px]">
                  관리
                </th>
              </tr>
              <tr className="bg-slate-100 text-slate-700 font-semibold text-center border-b border-slate-300">
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap">구분</th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap min-w-[74px]">출항</th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap min-w-[74px]">도착</th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap min-w-[64px]">통관일</th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap min-w-[74px]">법인</th>
                <th className="border-r border-slate-300 px-2.5 py-1 whitespace-nowrap min-w-[92px]">외화</th>
                <th className="border-r border-slate-300 px-2 py-1 whitespace-nowrap min-w-[64px]">환율</th>
                <th className="border-r border-slate-300 px-2.5 py-1 whitespace-nowrap min-w-[96px]">원화 (₩)</th>
                <th className="border-r border-slate-300 px-2.5 py-1 whitespace-nowrap min-w-[82px]">부가가치세</th>
                <th className="border-r border-slate-300 px-2.5 py-1 whitespace-nowrap min-w-[76px]">물류비</th>
                <th className="border-r border-slate-300 px-2.5 py-1 whitespace-nowrap min-w-[84px]">합 계</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-300">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={25} className="py-12 text-center text-xs text-slate-500">
                    검색 조건에 해당하는 수입 내역이 없습니다.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const stages = [
                    item.schedule.etd,
                    item.schedule.arrival,
                    item.schedule.customs,
                    item.schedule.entity,
                  ];
                  return (
                    <React.Fragment key={item.id}>
                      <tr className="hover:bg-slate-50/70 transition-colors border-b border-slate-200">
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center font-mono-tabular font-semibold text-slate-800">
                          {item.seq}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-center font-medium text-slate-900">
                          {item.country}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-center text-slate-800">
                          {item.entity}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center text-slate-800">
                          {item.vehicle}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center text-slate-700">
                          {item.spec}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center font-medium text-slate-800">
                          {item.category}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-center font-mono-tabular text-slate-800">
                          {item.invoiceNo}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center text-slate-800">
                          {item.incoterms}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center text-slate-800">
                          {item.transferList ? '○' : ''}
                        </td>

                        <td className="border-r border-slate-300 px-2 py-1.5 text-center font-semibold text-blue-600 bg-slate-50/70">
                          계획
                        </td>
                        {stages.map((st, idx) => (
                          <td
                            key={`imp-plan-${idx}`}
                            className={`border-r border-slate-300 px-2 py-1.5 text-center font-mono-tabular whitespace-nowrap ${getCellBgClass(
                              st.state,
                            )}`}
                          >
                            {st.plan}
                          </td>
                        ))}

                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center text-slate-800">
                          {item.port}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-center font-medium text-slate-800">
                          {item.transportMode}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-center whitespace-pre-line font-mono-tabular text-slate-800">
                          {item.packing}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-right font-mono-tabular text-slate-900 whitespace-nowrap">
                          {formatCurrency(item.foreignAmount, item.currency)}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2 py-2 text-right font-mono-tabular text-slate-700">
                          {item.exchangeRate ? item.exchangeRate.toFixed(2) : '-'}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-right font-mono-tabular font-semibold text-slate-900">
                          {formatKrw(item.krwAmount)}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-right font-mono-tabular text-slate-800">
                          {formatKrw(item.vat)}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-right font-mono-tabular text-slate-800">
                          {formatKrw(item.logisticsCost)}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-right font-mono-tabular font-semibold text-slate-900 bg-slate-50/50">
                          {formatKrw(item.totalAncillary)}
                        </td>
                        <td rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-left whitespace-pre-line text-slate-700">
                          {item.remarks}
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

                      <tr className="hover:bg-slate-50/70 transition-colors">
                        <td className="border-r border-slate-300 px-2 py-1.5 text-center font-semibold text-rose-600 bg-slate-50/70">
                          실적
                        </td>
                        {stages.map((st, idx) => (
                          <td
                            key={`imp-actual-${idx}`}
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

            <tfoot>
              <tr className="bg-slate-100 border-t-2 border-slate-300 font-bold text-slate-900 text-[11px]">
                <td colSpan={19} className="border-r border-slate-300 py-2.5 px-3 text-center">
                  수입 비용 합계 (원화 환산 기준)
                </td>
                <td className="border-r border-slate-300 py-2.5 px-2.5 text-right font-mono-tabular">
                  ₩ {formatKrw(totals.krwAmount)}
                </td>
                <td className="border-r border-slate-300 py-2.5 px-2.5 text-right font-mono-tabular">
                  {formatKrw(totals.vat)}
                </td>
                <td className="border-r border-slate-300 py-2.5 px-2.5 text-right font-mono-tabular">
                  {formatKrw(totals.logisticsCost)}
                </td>
                <td className="border-r border-slate-300 py-2.5 px-2.5 text-right font-mono-tabular text-blue-800">
                  ₩ {formatKrw(totals.totalAncillary)}
                </td>
                <td colSpan={2} className="py-2.5 px-3 text-left text-slate-500 font-normal">
                  필터 적용 {filteredItems.length}건
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
