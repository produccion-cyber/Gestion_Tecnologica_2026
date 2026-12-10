import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Archive,
  BarChart3,
  BookOpen,
  ChevronDown,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Home,
  Menu,
  Printer,
  RotateCcw,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { EvaluationModule } from './components/EvaluationModule';
import { ExecutiveOverview } from './components/ExecutiveOverview';
import { InventoryModule } from './components/InventoryModule';
import { ManualModal } from './components/ManualModal';
import { ConfirmModal } from './components/Modals';
import { OnboardingTour } from './components/OnboardingTour';
import { Sigla } from './components/Sigla';
import { SurveillanceModule } from './components/SurveillanceModule';
import { TrackingModule } from './components/TrackingModule';
import { COMPANY_PROFILE, INITIAL_STATE } from './data/initialData';
import {
  AppState,
  EvaluationAlternative,
  EvaluationCriterion,
  InventoryItem,
  KpiIndicator,
  ModuleId,
  RoadmapStep,
  SurveillanceItem,
} from './types/iae';
import { generateSystemAlerts } from './utils/calculations';
import {
  exportModuleAsCsv,
  exportStateAsJson,
  exportWorkbookAsXls,
  triggerPdfPrint,
  validateImportedState,
} from './utils/exportUtils';
import { downloadUserManualPdf } from './utils/manualPdf';

const STORAGE_KEY = 'iae_gestion_tecnologica_v2';
const TOUR_KEY = 'iae_tour_done_v2';

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw);
    const valid = validateImportedState(parsed);
    return valid ?? INITIAL_STATE;
  } catch {
    return INITIAL_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [activeModule, setActiveModule] = useState<ModuleId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(TOUR_KEY) !== '1';
    } catch {
      return false;
    }
  });

  const [toast, setToast] = useState<{
    message: string;
    type: 'ok' | 'err';
    undoState?: AppState;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    if (!exportMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExportMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [exportMenuOpen]);

  const showToast = (message: string, type: 'ok' | 'err' = 'ok', undoState?: AppState) => {
    setToast({ message, type, undoState });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 6000);
  };

  const handleUndo = () => {
    if (!toast?.undoState) return;
    setState(toast.undoState);
    setToast({ message: 'Acción deshecha.', type: 'ok' });
  };

  const dismissTour = () => {
    setTourOpen(false);
    try {
      localStorage.setItem(TOUR_KEY, '1');
    } catch {
      // ignore
    }
  };

  const alerts = useMemo(() => generateSystemAlerts(state), [state]);

  const navItems: Array<{
    id: ModuleId;
    label: string;
    count?: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Inicio', icon: Home },
    { id: 'inventory', label: 'Inventario', count: state.inventory.length, icon: Archive },
    { id: 'surveillance', label: 'Vigilancia', count: state.surveillance.length, icon: Eye },
    { id: 'evaluation', label: 'Evaluación', count: state.alternatives.length, icon: BarChart3 },
    { id: 'tracking', label: 'Seguimiento', count: state.kpis.length, icon: Activity },
  ];

  const activeNav = navItems.find((n) => n.id === activeModule) ?? navItems[0];

  // Inventory CRUD
  const handleAddInventory = (item: Omit<InventoryItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      inventory: [{ id: `inv-${Date.now()}`, ...item }, ...prev.inventory],
    }));
    showToast('Activo agregado.');
  };

  const handleUpdateInventory = (item: InventoryItem) => {
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      inventory: prev.inventory.map((i) => (i.id === item.id ? item : i)),
    }));
    showToast('Activo actualizado.');
  };

  const handleDeleteInventory = (id: string) => {
    const snapshot = state;
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      inventory: prev.inventory.filter((i) => i.id !== id),
    }));
    showToast('Activo eliminado.', 'ok', snapshot);
  };

  // Surveillance CRUD
  const handleAddSurveillance = (item: Omit<SurveillanceItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      surveillance: [{ id: `vig-${Date.now()}`, ...item }, ...prev.surveillance],
    }));
    showToast('Señal registrada.');
  };

  const handleUpdateSurveillance = (item: SurveillanceItem) => {
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      surveillance: prev.surveillance.map((s) => (s.id === item.id ? item : s)),
    }));
    showToast('Señal actualizada.');
  };

  const handleDeleteSurveillance = (id: string) => {
    const snapshot = state;
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      surveillance: prev.surveillance.filter((s) => s.id !== id),
    }));
    showToast('Señal eliminada.', 'ok', snapshot);
  };

  // Evaluation CRUD
  const handleUpdateScore = (altId: string, criterionId: string, score: number) => {
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      alternatives: prev.alternatives.map((a) =>
        a.id === altId ? { ...a, scores: { ...a.scores, [criterionId]: score } } : a
      ),
    }));
  };

  const handleUpdateCriterionWeight = (criterionId: string, peso: number) => {
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      criteria: prev.criteria.map((c) => (c.id === criterionId ? { ...c, peso } : c)),
    }));
  };

  const handleResetWeights = () => {
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      criteria: INITIAL_STATE.criteria,
      alternatives: prev.alternatives.map((a) => {
        const baseAlt = INITIAL_STATE.alternatives.find((b) => b.id === a.id);
        return baseAlt ? { ...a, scores: baseAlt.scores, seleccionada: baseAlt.seleccionada } : a;
      }),
    }));
    showToast('Pesos restablecidos.');
  };

  const handleSelectAlternative = (altId: string) => {
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      alternatives: prev.alternatives.map((a) => ({ ...a, seleccionada: a.id === altId })),
    }));
    showToast('Ganadora fijada.');
  };

  const handleAddAlternative = (alt: Omit<EvaluationAlternative, 'id'>) => {
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      alternatives: [...prev.alternatives, { id: `alt-${Date.now()}`, ...alt }],
    }));
    showToast('Alternativa agregada.');
  };

  const handleUpdateAlternative = (alt: EvaluationAlternative) => {
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      alternatives: prev.alternatives.map((a) => (a.id === alt.id ? alt : a)),
    }));
    showToast('Alternativa actualizada.');
  };

  const handleDeleteAlternative = (id: string) => {
    const snapshot = state;
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      alternatives: prev.alternatives.filter((a) => a.id !== id),
    }));
    showToast('Alternativa eliminada.', 'ok', snapshot);
  };

  const handleAddCriterion = (crit: Omit<EvaluationCriterion, 'id'>) => {
    const newId = `crit-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      criteria: [...prev.criteria, { id: newId, ...crit }],
      alternatives: prev.alternatives.map((a) => ({
        ...a,
        scores: { ...a.scores, [newId]: 3 },
      })),
    }));
    showToast('Criterio añadido.');
  };

  const handleUpdateCriterion = (crit: EvaluationCriterion) => {
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      criteria: prev.criteria.map((c) => (c.id === crit.id ? crit : c)),
    }));
    showToast('Criterio actualizado.');
  };

  const handleDeleteCriterion = (id: string) => {
    const snapshot = state;
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      criteria: prev.criteria.filter((c) => c.id !== id),
    }));
    showToast('Criterio eliminado.', 'ok', snapshot);
  };

  // KPI & Roadmap CRUD
  const handleAddKpi = (kpi: Omit<KpiIndicator, 'id'>) => {
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      kpis: [...prev.kpis, { id: `kpi-${Date.now()}`, ...kpi }],
    }));
    showToast('Indicador creado.');
  };

  const handleUpdateKpi = (kpi: KpiIndicator) => {
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      kpis: prev.kpis.map((k) => (k.id === kpi.id ? kpi : k)),
    }));
  };

  const handleDeleteKpi = (id: string) => {
    const snapshot = state;
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      kpis: prev.kpis.filter((k) => k.id !== id),
    }));
    showToast('Indicador eliminado.', 'ok', snapshot);
  };

  const handleUpdateRoadmapStatus = (id: string, estado: RoadmapStep['estado']) => {
    setState((prev) => ({
      ...prev,
      lastModified: new Date().toISOString().slice(0, 10),
      roadmap: prev.roadmap.map((r) => (r.id === id ? { ...r, estado } : r)),
    }));
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const valid = validateImportedState(parsed);
        if (!valid) {
          showToast('Archivo JSON inválido.', 'err');
          return;
        }
        setState(valid);
        showToast('Respaldo JSON restaurado.');
      } catch {
        showToast('Error al leer JSON.', 'err');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetDefaults = () => {
    const snapshot = state;
    setState(INITIAL_STATE);
    localStorage.removeItem(STORAGE_KEY);
    showToast('Datos iniciales restaurados.', 'ok', snapshot);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 bg-white">
        <div className="flex h-16 items-center border-b border-slate-200 px-6">
          <button
            type="button"
            onClick={() => setActiveModule('overview')}
            className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <Sigla term="IAE" /> Gestión
          </button>
        </div>

        <nav aria-label="Navegación principal" className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveModule(item.id)}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 space-y-1.5">
          <button
            type="button"
            onClick={() => setManualOpen(true)}
            className="flex w-full items-center justify-between rounded-md px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
          >
            <span className="flex items-center gap-2">
              <BookOpen className="h-3.5 w-3.5 text-[#0F4C81]" />
              <span>Manual de usuario</span>
            </span>
            <span className="font-mono text-[11px] text-slate-400">PDF</span>
          </button>
          <button
            type="button"
            onClick={() => setTourOpen(true)}
            className="flex w-full items-center justify-between rounded-md px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <span>Recorrido rápido</span>
            <span className="font-mono text-[11px] text-slate-400">3 pasos</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-60 flex-col border-r border-slate-200 bg-white">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-5">
              <span className="font-display text-base font-bold text-slate-900">
                <Sigla term="IAE" /> Gestión
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Cerrar menú"
                className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveModule(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-xs font-medium ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span className="font-mono text-[11px] tabular-nums">{item.count}</span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-slate-200 p-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setManualOpen(true);
                }}
                className="flex w-full items-center justify-between rounded-md px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="h-3.5 w-3.5 text-[#0F4C81]" />
                  <span>Manual de usuario</span>
                </span>
                <span className="font-mono text-[11px] text-slate-400">PDF</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:pl-60 print-full-width">
        {/* Top Bar Contract: Breadcrumb | Export Menu + Restaurar */}
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir navegación"
              className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-xs truncate">
              <span className="hidden sm:inline text-slate-500">
                <Sigla term="IAE" />
              </span>
              <span className="hidden sm:inline text-slate-400" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">{activeNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden sm:inline">Restaurar</span>
            </button>

            <div className="relative" ref={exportMenuRef}>
              <button
                type="button"
                onClick={() => setExportMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Exportar</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-300" />
              </button>

              {exportMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-56 rounded-lg border border-slate-200 bg-white py-1.5 shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      downloadUserManualPdf();
                      setExportMenuOpen(false);
                      showToast('Manual de usuario (PDF) descargado.');
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-[#0F4C81] hover:bg-slate-50"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>
                      Manual de usuario (<Sigla term="PDF" />)
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false);
                      setTimeout(() => triggerPdfPrint(), 100);
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <Printer className="h-3.5 w-3.5 text-slate-600" />
                    <span>
                      Imprimir / <Sigla term="PDF" />
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      exportWorkbookAsXls(state);
                      setExportMenuOpen(false);
                      showToast('Excel (.xls) descargado.');
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                    <span>Excel (.xls)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      exportModuleAsCsv(state, activeModule);
                      setExportMenuOpen(false);
                      showToast('Tabla CSV descargada.');
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <FileText className="h-3.5 w-3.5 text-slate-600" />
                    <span>
                      Tabla <Sigla term="CSV" />
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      exportStateAsJson(state);
                      setExportMenuOpen(false);
                      showToast('Respaldo JSON descargado.');
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5 text-[#0F4C81]" />
                    <span>
                      Respaldo <Sigla term="JSON" />
                    </span>
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <Upload className="h-3.5 w-3.5 text-slate-600" />
                    <span>
                      Importar <Sigla term="JSON" />
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Bottom Tab Bar (<= 10% viewport height) */}
        <nav
          aria-label="Pestañas móviles"
          className="no-print fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white py-1.5 lg:hidden"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveModule(item.id)}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium ${
                  active ? 'text-[#0F4C81]' : 'text-slate-500'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Print Header */}
        <div className="hidden print-only mb-5 border-b border-slate-300 pb-3">
          <div className="flex items-baseline justify-between text-xs">
            <div>
              <h1 className="text-base font-bold text-slate-900">{COMPANY_PROFILE.nombre}</h1>
              <span className="text-slate-600">
                {COMPANY_PROFILE.institucion} · {activeNav.label}
              </span>
            </div>
            <div className="text-right text-slate-600">
              <div>{COMPANY_PROFILE.autores}</div>
              <div>
                Docente: {COMPANY_PROFILE.docente} · {COMPANY_PROFILE.fecha}
              </div>
            </div>
          </div>
        </div>

        {/* Viewport */}
        <main className="mx-auto w-full max-w-[1200px] flex-1 p-4 pb-20 sm:p-8 lg:pb-8">
          <OnboardingTour
            open={tourOpen}
            onDismiss={dismissTour}
            onGoToTab={(tab) => setActiveModule(tab)}
          />

          {activeModule === 'overview' && (
            <ExecutiveOverview
              state={state}
              alerts={alerts}
              onNavigate={(m) => setActiveModule(m)}
            />
          )}
          {activeModule === 'inventory' && (
            <InventoryModule
              items={state.inventory}
              onAdd={handleAddInventory}
              onUpdate={handleUpdateInventory}
              onDelete={handleDeleteInventory}
            />
          )}
          {activeModule === 'surveillance' && (
            <SurveillanceModule
              items={state.surveillance}
              onAdd={handleAddSurveillance}
              onUpdate={handleUpdateSurveillance}
              onDelete={handleDeleteSurveillance}
            />
          )}
          {activeModule === 'evaluation' && (
            <EvaluationModule
              criteria={state.criteria}
              alternatives={state.alternatives}
              constraints={state.constraints}
              capexBreakdown={state.capexBreakdown}
              onUpdateScore={handleUpdateScore}
              onUpdateCriterionWeight={handleUpdateCriterionWeight}
              onSelectAlternative={handleSelectAlternative}
              onAddAlternative={handleAddAlternative}
              onUpdateAlternative={handleUpdateAlternative}
              onDeleteAlternative={handleDeleteAlternative}
              onAddCriterion={handleAddCriterion}
              onUpdateCriterion={handleUpdateCriterion}
              onDeleteCriterion={handleDeleteCriterion}
              onResetWeights={handleResetWeights}
            />
          )}
          {activeModule === 'tracking' && (
            <TrackingModule
              kpis={state.kpis}
              roadmap={state.roadmap}
              onAddKpi={handleAddKpi}
              onUpdateKpi={handleUpdateKpi}
              onDeleteKpi={handleDeleteKpi}
              onUpdateRoadmapStatus={handleUpdateRoadmapStatus}
            />
          )}
        </main>
      </div>

      {/* Hidden JSON Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportJson}
        className="hidden"
      />

      {/* Reset Confirmation */}
      <ConfirmModal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        onConfirm={handleResetDefaults}
        title="Restaurar datos"
        description="Se restaurarán los datos iniciales del caso IAE. Podrás deshacer esta acción desde el aviso."
        confirmLabel="Restaurar"
      />

      {/* User Manual Preview & PDF Download */}
      <ManualModal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        onDownloaded={() => showToast('Manual de usuario (PDF) descargado.')}
      />

      {/* Toast with optional Undo */}
      {toast && (
        <div
          role="status"
          className={`no-print fixed right-4 bottom-16 z-50 flex items-center gap-3 rounded-md border px-4 py-2.5 text-xs font-medium shadow-lg lg:bottom-5 ${
            toast.type === 'err'
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-slate-200 bg-slate-900 text-white'
          }`}
        >
          <span>{toast.message}</span>
          {toast.undoState && (
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-1 text-[11px] font-semibold text-white hover:bg-white/25"
            >
              <Undo2 className="h-3 w-3" />
              Deshacer
            </button>
          )}
        </div>
      )}
    </div>
  );
}
