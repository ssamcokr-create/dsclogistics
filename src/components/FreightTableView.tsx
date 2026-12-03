import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calculator,
  Download,
  Edit3,
  FileText,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { LOGISTICS_POLICIES } from '../data/seedData';
import { FreightQuote, RfqStandard } from '../types/logistics';
import { downloadCsv, formatUsd } from '../utils/logisticsHelpers';

interface FreightTableViewProps {
  quotes: FreightQuote[];
  rfqStandards: RfqStandard[];
  onAddNew: () => void;
  onEdit: (quote: FreightQuote) => void;
  onDelete: (id: string) => void;
}

type FreightSubTab = 'rates' | 'rfq' | 'policies';

export const FreightTableView: React.FC<FreightTableViewProps> = ({
  quotes,
  rfqStandards,
  onAddNew,
  onEdit,
  onDelete,
}) => {
  const [subTab, setSubTab] = useState<FreightSubTab>('rates');
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [forwarderFilter, setForwarderFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // ETD -> ETA Simulator State
  const [simEntityId, setSimEntityId] = useState<string>(rfqStandards[0]?.id ?? '');
  const [simEtdDate, setSimEtdDate] = useState<string>('2026-12-04');

  const countries = useMemo(
    () => Array.from(new Set(quotes.map((q) => q.country).filter(Boolean))),
    [quotes],
  );
  const forwarders = useMemo(
    () => Array.from(new Set(quotes.map((q) => q.forwarder).filter(Boolean))),
    [quotes],
  );

  const filteredQuotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return quotes.filter((item) => {
      if (countryFilter !== 'ALL' && item.country !== countryFilter) return false;
      if (forwarderFilter !== 'ALL' && item.forwarder !== forwarderFilter) return false;
      if (q) {
        const text = [item.country, item.entity, item.port, item.forwarder, item.remarks]
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [quotes, countryFilter, forwarderFilter, searchQuery]);

  const simResult = useMemo(() => {
    const rfq = rfqStandards.find((r) => r.id === simEntityId) ?? rfqStandards[0];
    if (!rfq || !simEtdDate) return null;
    const base = new Date(`${simEtdDate}T00:00:00`);
    if (Number.isNaN(base.getTime())) return null;

    const addDays = (d: Date, days: number) => {
      const next = new Date(d);
      next.setDate(next.getDate() + days);
      return next.toISOString().slice(0, 10);
    };

    const matchingQuote = quotes.find(
      (q) => q.entity === rfq.entity || (q.country === rfq.country && q.port.includes(rfq.port.split(' ')[0])),
    );

    return {
      rfq,
      generalEta: addDays(base, rfq.generalDays),
      guaranteeEta: addDays(base, rfq.guaranteeDays),
      matchingQuote,
    };
  }, [rfqStandards, quotes, simEntityId, simEtdDate]);

  const handleExportCsv = () => {
    const headers = [
      '순',
      '국가',
      '법인',
      '항구',
      '1분기(40HQ $)',
      '2분기(40HQ $)',
      '3분기(40HQ $)',
      '4분기(40HQ $)',
      '보장 L/TIME',
      '물류사',
      '비고',
    ];
    const rows = filteredQuotes.map((q) => [
      q.seq,
      q.country,
      q.entity,
      q.port,
      q.q1Rate,
      q.q2Rate,
      q.q3Rate,
      q.q4Rate,
      q.guaranteedLeadTimeLabel,
      q.forwarder,
      q.remarks,
    ]);
    downloadCsv('26년_해상운임_견적관리표.csv', headers, rows);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">
            26년 해상 운임 견적 및 RFQ 리드타임 관리표
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            40HQ 분기별 해상운임, 보장 L/TIME, RFQ 도착기준 및 법인별 물류 이슈 관리
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setSubTab('rates')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors whitespace-nowrap ${
                subTab === 'rates' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              해상 운임 견적 (40HQ)
            </button>
            <button
              type="button"
              onClick={() => setSubTab('rfq')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors whitespace-nowrap ${
                subTab === 'rfq' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              견적 조건(RFQ) &amp; ETA 계산기
            </button>
            <button
              type="button"
              onClick={() => setSubTab('policies')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-colors whitespace-nowrap ${
                subTab === 'policies' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              이슈 · 운영지침 · 통관서류
            </button>
          </div>

          {subTab === 'rates' && (
            <>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                CSV 저장
              </button>
              <button
                type="button"
                onClick={onAddNew}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                노선 운임 추가
              </button>
            </>
          )}
        </div>
      </div>

      {/* Sub-tab 1: Ocean Freight Quarterly Quotes (Image 3) */}
      {subTab === 'rates' && (
        <>
          <div className="rounded-xl border border-slate-200 bg-white p-3 flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="국가, 법인, 항구, 물류사 검색..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              aria-label="국가 필터"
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
              value={forwarderFilter}
              onChange={(e) => setForwarderFilter(e.target.value)}
              aria-label="물류사 필터"
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              <option value="ALL">전체 물류사</option>
              {forwarders.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>

            <div className="ml-auto text-xs text-slate-500 font-mono-tabular">
              총 {filteredQuotes.length}개 노선 · 4분기(&apos;26.10 ~ &apos;26.12) 적용 중
            </div>
          </div>

          <div className="rounded-xl border border-slate-300 bg-white overflow-hidden">
            <div className="overflow-x-auto data-scroll">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-sky-50/90 text-slate-800 font-semibold text-center border-b border-slate-300">
                    <th rowSpan={2} className="border-r border-slate-300 px-3 py-2.5 whitespace-nowrap">
                      순
                    </th>
                    <th rowSpan={2} className="border-r border-slate-300 px-3 py-2.5 whitespace-nowrap">
                      국가
                    </th>
                    <th rowSpan={2} className="border-r border-slate-300 px-3 py-2.5 whitespace-nowrap">
                      법인
                    </th>
                    <th rowSpan={2} className="border-r border-slate-300 px-3 py-2.5 whitespace-nowrap">
                      항구
                    </th>
                    <th colSpan={4} className="border-r border-b border-slate-300 px-3 py-1.5 whitespace-nowrap">
                      운임비용 (40HQ)
                    </th>
                    <th rowSpan={2} className="border-r border-slate-300 px-3 py-2.5 whitespace-nowrap">
                      보장 L/TIME
                    </th>
                    <th rowSpan={2} className="border-r border-slate-300 px-3 py-2.5 whitespace-nowrap">
                      물류사
                    </th>
                    <th rowSpan={2} className="border-r border-slate-300 px-3 py-2.5 whitespace-nowrap">
                      비고
                    </th>
                    <th rowSpan={2} className="px-3 py-2.5 whitespace-nowrap">
                      관리
                    </th>
                  </tr>
                  <tr className="bg-sky-50/60 text-slate-700 font-semibold text-center border-b border-slate-300">
                    <th className="border-r border-slate-300 px-3 py-1.5 whitespace-nowrap">
                      1분기 (&apos;26.01 ~ &apos;26.03)
                    </th>
                    <th className="border-r border-slate-300 px-3 py-1.5 whitespace-nowrap">
                      2분기 (&apos;26.04 ~ &apos;26.06)
                    </th>
                    <th className="border-r border-slate-300 px-3 py-1.5 whitespace-nowrap">
                      3분기 (&apos;26.07 ~ &apos;26.09)
                    </th>
                    <th className="border-r border-slate-300 px-3 py-1.5 whitespace-nowrap bg-rose-50/80 text-rose-900 border-t-2 border-t-rose-600">
                      4분기 (&apos;26.10 ~ &apos;26.12) ★
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredQuotes.map((q) => {
                    const q3ToQ4Diff = q.q4Rate - q.q3Rate;
                    return (
                      <tr key={q.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="border-r border-slate-200 px-3 py-2.5 text-center font-mono-tabular font-semibold text-slate-700">
                          {q.seq}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 text-center font-semibold text-slate-900">
                          {q.country}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 text-center text-slate-800">
                          {q.entity}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 text-center font-mono-tabular text-slate-800">
                          {q.port}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 text-right font-mono-tabular text-slate-700">
                          {formatUsd(q.q1Rate)}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 text-right font-mono-tabular text-slate-700">
                          {formatUsd(q.q2Rate)}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 text-right font-mono-tabular text-slate-700">
                          {formatUsd(q.q3Rate)}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 text-right font-mono-tabular font-bold bg-rose-50/40 text-slate-900">
                          <div className="flex items-center justify-end gap-1.5">
                            <span>{formatUsd(q.q4Rate)}</span>
                            {q3ToQ4Diff !== 0 && (
                              <span
                                className={`text-[10px] font-semibold ${
                                  q3ToQ4Diff > 0 ? 'text-rose-600' : 'text-emerald-700'
                                }`}
                              >
                                ({q3ToQ4Diff > 0 ? `+${q3ToQ4Diff}` : q3ToQ4Diff})
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 text-center font-mono-tabular font-medium text-slate-800">
                          {q.guaranteedLeadTimeLabel}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 text-center text-slate-800">
                          {q.forwarder}
                        </td>
                        <td className="border-r border-slate-200 px-3 py-2.5 text-left text-slate-600">
                          {q.remarks || '-'}
                        </td>
                        <td className="px-2.5 py-2.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEdit(q)}
                              title="수정"
                              className="rounded p-1.5 text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(q.id)}
                              title="삭제"
                              className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Sub-tab 2: RFQ Standards & Live ETD-to-ETA Calculator (Image 5) */}
      {subTab === 'rfq' && (
        <div className="space-y-5">
          {/* Interactive ETD -> ETA Simulator */}
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 mb-4">
              <Calculator className="h-4 w-4 text-blue-700" />
              <h2 className="text-sm font-semibold text-slate-900">
                RFQ 도착 기준(ETD → ETA) &amp; 4분기 예상 운임 시뮬레이터
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-4">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  대상 국가 / 법인 / 도착항
                </label>
                <select
                  value={simEntityId}
                  onChange={(e) => setSimEntityId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                >
                  {rfqStandards.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.country} · {r.entity} ({r.port}) [{r.conditionType}]
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  선적 출항 예정일 (ETD)
                </label>
                <input
                  type="date"
                  value={simEtdDate}
                  onChange={(e) => setSimEtdDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono-tabular text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              {simResult && (
                <div className="md:col-span-5 grid grid-cols-3 gap-2.5">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                    <div className="text-[11px] text-slate-500">표준 도착 (General)</div>
                    <div className="mt-0.5 text-sm font-bold text-blue-800 font-mono-tabular">
                      {simResult.generalEta}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono-tabular">
                      ETD + {simResult.rfq.generalDays}일
                    </div>
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-2.5">
                    <div className="text-[11px] text-emerald-800">보장 도착 (Guarantee)</div>
                    <div className="mt-0.5 text-sm font-bold text-emerald-900 font-mono-tabular">
                      {simResult.guaranteeEta}
                    </div>
                    <div className="text-[10px] text-emerald-700 font-mono-tabular">
                      ETD + {simResult.rfq.guaranteeDays}일
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                    <div className="text-[11px] text-slate-500">4분기 40HQ 운임</div>
                    <div className="mt-0.5 text-sm font-bold text-slate-900 font-mono-tabular">
                      {simResult.matchingQuote ? formatUsd(simResult.matchingQuote.q4Rate) : '별도견적'}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {simResult.matchingQuote?.forwarder ?? simResult.rfq.incotermRule}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* RFQ Standards Matrix Table (Image 5) */}
          <div className="rounded-xl border border-slate-300 bg-white overflow-hidden">
            <div className="overflow-x-auto data-scroll">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-800 font-semibold text-center border-b border-slate-300">
                    <th rowSpan={2} className="border-r border-slate-300 px-3 py-2">
                      국가
                    </th>
                    <th rowSpan={2} className="border-r border-slate-300 px-3 py-2">
                      법인
                    </th>
                    <th rowSpan={2} className="border-r border-slate-300 px-3 py-2">
                      도착항
                    </th>
                    <th colSpan={2} className="border-r border-b border-slate-300 px-3 py-1.5 bg-sky-50">
                      CIF 조건 (도착항)
                    </th>
                    <th colSpan={2} className="border-r border-b border-slate-300 px-3 py-1.5 bg-lime-50">
                      DAP 조건 (법인)
                    </th>
                    <th rowSpan={2} className="border-r border-slate-300 px-3 py-2">
                      기본 운임조건
                    </th>
                    <th rowSpan={2} className="px-3 py-2">
                      비고 / 운영 기준
                    </th>
                  </tr>
                  <tr className="bg-slate-50 text-slate-700 font-semibold text-center border-b border-slate-300">
                    <th className="border-r border-slate-300 px-3 py-1.5 bg-sky-50/50">General [표준]</th>
                    <th className="border-r border-slate-300 px-3 py-1.5 bg-rose-50/50">Guarantee [보장]</th>
                    <th className="border-r border-slate-300 px-3 py-1.5 bg-amber-50/50">General [표준]</th>
                    <th className="border-r border-slate-300 px-3 py-1.5 bg-lime-100/70">Guarantee [보장]</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {rfqStandards.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/80">
                      <td className="border-r border-slate-200 px-3 py-2.5 text-center font-semibold text-slate-900">
                        {r.country}
                      </td>
                      <td className="border-r border-slate-200 px-3 py-2.5 text-center text-slate-800">
                        {r.entity}
                      </td>
                      <td className="border-r border-slate-200 px-3 py-2.5 text-center font-mono-tabular text-slate-800">
                        {r.port}
                      </td>
                      <td className="border-r border-slate-200 px-3 py-2.5 text-center font-mono-tabular font-semibold text-blue-800">
                        {r.conditionType === 'CIF' ? `ETD+${r.generalDays}` : '—'}
                      </td>
                      <td className="border-r border-slate-200 px-3 py-2.5 text-center font-mono-tabular font-semibold text-rose-700">
                        {r.conditionType === 'CIF' ? `ETD+${r.guaranteeDays}` : '—'}
                      </td>
                      <td className="border-r border-slate-200 px-3 py-2.5 text-center font-mono-tabular font-semibold text-amber-800">
                        {r.conditionType === 'DAP' ? `ETD+${r.generalDays}` : '—'}
                      </td>
                      <td className="border-r border-slate-200 px-3 py-2.5 text-center font-mono-tabular font-semibold text-emerald-800 bg-lime-50/50">
                        {r.conditionType === 'DAP' ? `ETD+${r.guaranteeDays}` : '—'}
                      </td>
                      <td className="border-r border-slate-200 px-3 py-2.5 text-center font-medium text-slate-700">
                        {r.incotermRule}
                      </td>
                      <td className="px-3 py-2.5 text-left text-slate-600">{r.specialNote || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab 3: Issues, General Policies, Air & Customs Rules (Images 4, 6, 7) */}
      {subTab === 'policies' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <AlertCircle className="h-4 w-4 text-orange-600" />
              <span>주요 이슈사항 (운임 · 프리타임 · 현지물류비)</span>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
              {LOGISTICS_POLICIES.issues.map((line, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-mono-tabular font-semibold text-slate-400">0{i + 1}.</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <FileText className="h-4 w-4 text-blue-700" />
              <span>기타 운영 기준 및 항공 물류 귀책 기준</span>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
              {LOGISTICS_POLICIES.generalNotes.map((line, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-mono-tabular font-semibold text-slate-400">0{i + 1}.</span>
                  <span>{line}</span>
                </li>
              ))}
              {LOGISTICS_POLICIES.airRules.map((line, i) => (
                <li key={`air-${i}`} className="flex gap-2 pt-2 border-t border-slate-100 font-medium text-slate-900">
                  <span className="font-mono-tabular font-semibold text-amber-600">항공</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="lg:col-span-2 rounded-xl border border-rose-200 bg-rose-50/40 p-5 space-y-2.5">
            <h3 className="text-sm font-bold text-rose-900">
              설비 발송 및 통관 시 필수 제출 서류 · 중량정보 안내
            </h3>
            <ul className="space-y-2 text-xs text-rose-950 leading-relaxed">
              {LOGISTICS_POLICIES.customsRequirements.map((line, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-mono-tabular font-bold">•</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
};
