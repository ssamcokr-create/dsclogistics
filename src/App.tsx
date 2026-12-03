import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Anchor,
  ArrowDownLeft,
  ArrowUpRight,
  Menu,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { ExportTableView } from './components/ExportTableView';
import { FreightTableView } from './components/FreightTableView';
import { ImportTableView } from './components/ImportTableView';
import { ExportFormModal, FreightFormModal, ImportFormModal } from './components/Modals';
import {
  INITIAL_EXPORT_ITEMS,
  INITIAL_FREIGHT_QUOTES,
  INITIAL_IMPORT_ITEMS,
  INITIAL_RFQ_STANDARDS,
} from './data/seedData';
import {
  ActiveTab,
  ExportItem,
  ExportOverallStatus,
  FreightQuote,
  ImportItem,
} from './types/logistics';
import { getExportOverallStatus } from './utils/logisticsHelpers';

const STORAGE_KEYS = {
  export: 'dsc_logistics_export_v1',
  import: 'dsc_logistics_import_v1',
  freight: 'dsc_logistics_freight_v1',
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [exportItems, setExportItems] = useState<ExportItem[]>(() =>
    loadStored(STORAGE_KEYS.export, INITIAL_EXPORT_ITEMS),
  );
  const [importItems, setImportItems] = useState<ImportItem[]>(() =>
    loadStored(STORAGE_KEYS.import, INITIAL_IMPORT_ITEMS),
  );
  const [freightQuotes, setFreightQuotes] = useState<FreightQuote[]>(() =>
    loadStored(STORAGE_KEYS.freight, INITIAL_FREIGHT_QUOTES),
  );

  const [exportTableInitialStatus, setExportTableInitialStatus] = useState<
    ExportOverallStatus | 'ALL'
  >('ALL');

  // Modal states
  const [exportModalState, setExportModalState] = useState<{
    open: boolean;
    item: ExportItem | null;
  }>({ open: false, item: null });
  const [importModalState, setImportModalState] = useState<{
    open: boolean;
    item: ImportItem | null;
  }>({ open: false, item: null });
  const [freightModalState, setFreightModalState] = useState<{
    open: boolean;
    item: FreightQuote | null;
  }>({ open: false, item: null });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.export, JSON.stringify(exportItems));
    } catch {
      // Ignore storage quota issues
    }
  }, [exportItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.import, JSON.stringify(importItems));
    } catch {
      // Ignore storage quota issues
    }
  }, [importItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.freight, JSON.stringify(freightQuotes));
    } catch {
      // Ignore storage quota issues
    }
  }, [freightQuotes]);

  const delayedCount = useMemo(
    () => exportItems.filter((i) => getExportOverallStatus(i) === '일정 지연').length,
    [exportItems],
  );

  const nextExportSeq = useMemo(
    () => Math.max(0, ...exportItems.map((i) => i.seq)) + 1,
    [exportItems],
  );
  const nextImportSeq = useMemo(
    () => Math.max(0, ...importItems.map((i) => i.seq)) + 1,
    [importItems],
  );
  const nextFreightSeq = useMemo(
    () => Math.max(0, ...freightQuotes.map((q) => q.seq)) + 1,
    [freightQuotes],
  );

  const handleSaveExport = (item: ExportItem) => {
    setExportItems((prev) => {
      const exists = prev.some((p) => p.id === item.id);
      if (exists) {
        return prev.map((p) => (p.id === item.id ? item : p));
      }
      return [...prev, item];
    });
    setExportModalState({ open: false, item: null });
  };

  const handleDeleteExport = (id: string) => {
    setExportItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleToggleDocCheck = (
    id: string,
    field: 'nameplatePhoto' | 'manualCatalog' | 'indiaWeightSpec',
  ) => {
    setExportItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              docsChecklist: {
                ...item.docsChecklist,
                [field]: !item.docsChecklist[field],
              },
              updatedAt: new Date().toISOString(),
            }
          : item,
      ),
    );
  };

  const handleSaveImport = (item: ImportItem) => {
    setImportItems((prev) => {
      const exists = prev.some((p) => p.id === item.id);
      if (exists) {
        return prev.map((p) => (p.id === item.id ? item : p));
      }
      return [...prev, item];
    });
    setImportModalState({ open: false, item: null });
  };

  const handleDeleteImport = (id: string) => {
    setImportItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleSaveFreight = (item: FreightQuote) => {
    setFreightQuotes((prev) => {
      const exists = prev.some((p) => p.id === item.id);
      if (exists) {
        return prev.map((p) => (p.id === item.id ? item : p));
      }
      return [...prev, item];
    });
    setFreightModalState({ open: false, item: null });
  };

  const handleDeleteFreight = (id: string) => {
    setFreightQuotes((prev) => prev.filter((i) => i.id !== id));
  };

  const handleResetDefaults = () => {
    setExportItems(INITIAL_EXPORT_ITEMS);
    setImportItems(INITIAL_IMPORT_ITEMS);
    setFreightQuotes(INITIAL_FREIGHT_QUOTES);
    localStorage.removeItem(STORAGE_KEYS.export);
    localStorage.removeItem(STORAGE_KEYS.import);
    localStorage.removeItem(STORAGE_KEYS.freight);
  };

  const navItems: {
    id: ActiveTab;
    label: string;
    sub: string;
    icon: typeof Activity;
    count: number;
  }[] = [
    {
      id: 'dashboard',
      label: '실시간 수출 대시보드',
      sub: '실시간 공정 · 지연 모니터링',
      icon: Activity,
      count: delayedCount,
    },
    {
      id: 'export',
      label: '수출 설비·TOOL 현황',
      sub: '26년 수출 관리표',
      icon: ArrowUpRight,
      count: exportItems.length,
    },
    {
      id: 'import',
      label: '수입 설비·TOOL 현황',
      sub: '수입 비용 · 부대비용 관리',
      icon: ArrowDownLeft,
      count: importItems.length,
    },
    {
      id: 'freight',
      label: '해상운임 · RFQ 관리표',
      sub: '40HQ 분기운임 · ETA 계산',
      icon: Anchor,
      count: freightQuotes.length,
    },
  ];

  const activeBreadcrumbLabel =
    navItems.find((n) => n.id === activeTab)?.label ?? '실시간 수출 대시보드';

  const handlePrimaryCta = () => {
    if (activeTab === 'import') {
      setImportModalState({ open: true, item: null });
    } else if (activeTab === 'freight') {
      setFreightModalState({ open: true, item: null });
    } else {
      setExportModalState({ open: true, item: null });
    }
  };

  const primaryCtaLabel =
    activeTab === 'import'
      ? '수입 건 등록'
      : activeTab === 'freight'
        ? '노선 운임 추가'
        : '수출 건 등록';

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 bg-white">
        <div className="h-14 flex items-center px-5 border-b border-slate-200">
          <span className="text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap">
            DSC 설비·TOOL 물류관리
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'export') setExportTableInitialStatus('ALL');
                  setActiveTab(item.id);
                }}
                className={`w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-900'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-blue-700' : 'text-slate-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{item.label}</div>
                    <div className="text-[11px] text-slate-500 truncate">{item.sub}</div>
                  </div>
                </div>
                <span
                  className={`ml-2 text-[11px] font-mono-tabular font-semibold shrink-0 ${
                    item.id === 'dashboard' && item.count > 0
                      ? 'text-orange-700'
                      : isActive
                        ? 'text-blue-700'
                        : 'text-slate-400'
                  }`}
                >
                  {item.id === 'dashboard'
                    ? item.count > 0
                      ? `지연 ${item.count}`
                      : '정상'
                    : item.count}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 space-y-2">
          <div className="rounded-lg bg-slate-50 p-3 text-[11px] text-slate-600 leading-relaxed">
            <div className="font-semibold text-slate-800 mb-1">DSC물류센터 관리기준</div>
            <div>인도: CIF · 원산지 중량 필수</div>
            <div>유럽·튀르키예: 희망봉 루트 우회</div>
          </div>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            초기 기준 데이터 복원
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 w-64 max-w-[80vw] bg-white border-r border-slate-200 flex flex-col">
            <div className="h-14 flex items-center justify-between px-4 border-b border-slate-200">
              <span className="text-sm font-bold text-slate-900">DSC 설비·TOOL 물류관리</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-left ${
                      isActive ? 'bg-blue-50 text-blue-900' : 'text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-xs font-semibold">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header Bar (Clean Breadcrumb + 1 Primary CTA) */}
        <header className="sticky top-0 z-30 h-14 border-b border-slate-200 bg-white/95 backdrop-blur-xs px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="메뉴 열기"
              className="lg:hidden rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="text-slate-400 font-medium whitespace-nowrap hidden sm:inline">
                DSC물류센터
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {activeBreadcrumbLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              {primaryCtaLabel}
            </button>
          </div>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              exportItems={exportItems}
              onEditExport={(item) => setExportModalState({ open: true, item })}
              onNavigateToTable={(status) => {
                setExportTableInitialStatus(status ?? 'ALL');
                setActiveTab('export');
              }}
              onToggleDocCheck={handleToggleDocCheck}
            />
          )}

          {activeTab === 'export' && (
            <ExportTableView
              key={exportTableInitialStatus}
              items={exportItems}
              initialStatusFilter={exportTableInitialStatus}
              onAddNew={() => setExportModalState({ open: true, item: null })}
              onEdit={(item) => setExportModalState({ open: true, item })}
              onDelete={handleDeleteExport}
            />
          )}

          {activeTab === 'import' && (
            <ImportTableView
              items={importItems}
              onAddNew={() => setImportModalState({ open: true, item: null })}
              onEdit={(item) => setImportModalState({ open: true, item })}
              onDelete={handleDeleteImport}
            />
          )}

          {activeTab === 'freight' && (
            <FreightTableView
              quotes={freightQuotes}
              rfqStandards={INITIAL_RFQ_STANDARDS}
              onAddNew={() => setFreightModalState({ open: true, item: null })}
              onEdit={(item) => setFreightModalState({ open: true, item })}
              onDelete={handleDeleteFreight}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      {exportModalState.open && (
        <ExportFormModal
          initialItem={exportModalState.item}
          nextSeq={nextExportSeq}
          onClose={() => setExportModalState({ open: false, item: null })}
          onSave={handleSaveExport}
        />
      )}

      {importModalState.open && (
        <ImportFormModal
          initialItem={importModalState.item}
          nextSeq={nextImportSeq}
          onClose={() => setImportModalState({ open: false, item: null })}
          onSave={handleSaveImport}
        />
      )}

      {freightModalState.open && (
        <FreightFormModal
          initialItem={freightModalState.item}
          nextSeq={nextFreightSeq}
          onClose={() => setFreightModalState({ open: false, item: null })}
          onSave={handleSaveFreight}
        />
      )}
    </div>
  );
}
