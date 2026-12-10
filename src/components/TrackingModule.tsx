import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Edit2,
  Plus,
  Trash2,
} from 'lucide-react';
import { KpiDirection, KpiIndicator, RoadmapStep } from '../types/iae';
import { evaluateKpiStatus, formatEsNumber } from '../utils/calculations';
import { InfoButton } from './InfoButton';
import { ConfirmModal } from './Modals';
import { SideDrawer } from './SideDrawer';
import { RichSiglas } from './Sigla';

interface TrackingModuleProps {
  kpis: KpiIndicator[];
  roadmap: RoadmapStep[];
  onAddKpi: (kpi: Omit<KpiIndicator, 'id'>) => void;
  onUpdateKpi: (kpi: KpiIndicator) => void;
  onDeleteKpi: (id: string) => void;
  onUpdateRoadmapStatus: (id: string, estado: RoadmapStep['estado']) => void;
}

const emptyKpi: Omit<KpiIndicator, 'id'> = {
  nombre: '',
  unidad: '%',
  direccion: 'higher_better',
  base: 0,
  actual: 0,
  metaMes9: 80,
  metaMes18: 95,
  responsable: 'Producción',
  frecuencia: 'Mensual',
  umbralCritico: 50,
  nota: '',
  ultimaActualizacion: new Date().toISOString().slice(0, 10),
};

export const TrackingModule: React.FC<TrackingModuleProps> = ({
  kpis,
  roadmap,
  onAddKpi,
  onUpdateKpi,
  onDeleteKpi,
  onUpdateRoadmapStatus,
}) => {
  const [chipStatus, setChipStatus] = useState<string>('Todos');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<KpiIndicator, 'id'>>(emptyKpi);
  const [deleteTarget, setDeleteTarget] = useState<KpiIndicator | null>(null);

  const enriched = useMemo(() => {
    return kpis
      .map((k) => ({ kpi: k, evalRes: evaluateKpiStatus(k) }))
      .filter(({ evalRes }) => chipStatus === 'Todos' || evalRes.status === chipStatus);
  }, [kpis, chipStatus]);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...emptyKpi, ultimaActualizacion: new Date().toISOString().slice(0, 10) });
    setDrawerOpen(true);
  };

  const openEdit = (kpi: KpiIndicator) => {
    setEditingId(kpi.id);
    setForm({
      nombre: kpi.nombre,
      unidad: kpi.unidad,
      direccion: kpi.direccion,
      base: kpi.base,
      actual: kpi.actual,
      metaMes9: kpi.metaMes9,
      metaMes18: kpi.metaMes18,
      responsable: kpi.responsable,
      frecuencia: kpi.frecuencia,
      umbralCritico: kpi.umbralCritico,
      nota: kpi.nota,
      ultimaActualizacion: kpi.ultimaActualizacion,
    });
    setDrawerOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre.trim()) return;
    if (editingId) {
      onUpdateKpi({ id: editingId, ...form });
    } else {
      onAddKpi(form);
    }
    setDrawerOpen(false);
  };

  const handleQuickActual = (kpi: KpiIndicator, val: number) => {
    if (!Number.isFinite(val)) return;
    onUpdateKpi({
      ...kpi,
      actual: val,
      ultimaActualizacion: new Date().toISOString().slice(0, 10),
    });
  };

  const cycleRoadmapState = (step: RoadmapStep) => {
    const next: Record<RoadmapStep['estado'], RoadmapStep['estado']> = {
      Pendiente: 'En curso',
      'En curso': 'Completado',
      Completado: 'Pendiente',
    };
    onUpdateRoadmapStatus(step.id, next[step.estado]);
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-bold text-slate-900">Seguimiento de metas</h1>
          <span className="text-xs font-medium text-amber-800">
            · Metas propuestas (no resultados)
          </span>
          <InfoButton
            queVeo="Ves los 8 indicadores con su línea base, valor actual editable, metas propuestas al mes 9 y 18 y la ruta M1–M18."
            paraQueSirve="Sirve para actualizar avances mensuales y detectar brechas antes del arranque."
          />
        </div>

        <button
          type="button"
          onClick={openNew}
          className="no-print inline-flex items-center gap-1.5 rounded-md bg-[#0F4C81] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B3B66] whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          Nuevo indicador
        </button>
      </div>

      {/* Status Filter Chips */}
      <div className="no-print flex flex-wrap items-center gap-1.5">
        {['Todos', 'Alerta crítica', 'En progreso', 'En meta'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setChipStatus(st)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              chipStatus === st
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* 8 KPI Cards with Progress Bars */}
      {enriched.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white p-10 text-center">
          <span className="text-sm font-medium text-slate-900">Sin indicadores en este estado</span>
          <button
            type="button"
            onClick={() => setChipStatus('Todos')}
            className="mt-3 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Ver todos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {enriched.map(({ kpi, evalRes }) => {
            const barColor =
              evalRes.status === 'En meta'
                ? '#15803D'
                : evalRes.status === 'Alerta crítica'
                  ? '#B91C1C'
                  : '#D97706';

            return (
              <div
                key={kpi.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold text-slate-900">
                        <RichSiglas text={kpi.nombre} />
                      </h2>
                      <span className="font-mono text-[11px] text-slate-400">({kpi.unidad})</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      <RichSiglas text={kpi.responsable} /> ·{' '}
                      {kpi.direccion === 'lower_better' ? 'Menor es mejor' : 'Mayor es mejor'}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {evalRes.status === 'En meta' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 whitespace-nowrap">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        En meta
                      </span>
                    ) : evalRes.status === 'Alerta crítica' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 whitespace-nowrap">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Crítica
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 whitespace-nowrap">
                        <Clock className="h-3.5 w-3.5" />
                        En progreso
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => openEdit(kpi)}
                      aria-label={`Editar ${kpi.nombre}`}
                      className="no-print rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-800"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(kpi)}
                      aria-label={`Eliminar ${kpi.nombre}`}
                      className="no-print rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Base / Actual / Mes 9 / Mes 18 */}
                <div className="mt-4 grid grid-cols-4 gap-2 text-xs">
                  <div>
                    <span className="block text-[11px] text-slate-400">Base</span>
                    <span className="font-mono font-medium tabular-nums text-slate-700">
                      {formatEsNumber(kpi.base)}
                    </span>
                  </div>
                  <div>
                    <label
                      htmlFor={`kpi-act-${kpi.id}`}
                      className="block text-[11px] font-medium text-[#0F4C81]"
                    >
                      Actual
                    </label>
                    <input
                      id={`kpi-act-${kpi.id}`}
                      type="number"
                      step="0.1"
                      value={kpi.actual}
                      onChange={(e) => handleQuickActual(kpi, Number(e.target.value))}
                      className="mt-0.5 w-20 rounded border border-slate-200 px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[#0F4C81] focus:border-[#0F4C81] focus:outline-none"
                    />
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-400">Mes 9 (prop.)</span>
                    <span className="font-mono font-medium tabular-nums text-slate-800">
                      {kpi.metaMes9 !== null ? formatEsNumber(kpi.metaMes9) : 'por definir'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-400">Mes 18 (prop.)</span>
                    <span className="font-mono font-semibold tabular-nums text-emerald-700">
                      {kpi.metaMes18 !== null ? formatEsNumber(kpi.metaMes18) : 'por definir'}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 space-y-1">
                  <div className="h-2 w-full overflow-hidden rounded-sm bg-slate-100">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${Math.max(4, evalRes.progressPct)}%`,
                        backgroundColor: barColor,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Avance hacia meta propuesta</span>
                    <span className="font-mono font-medium tabular-nums">
                      {Math.round(evalRes.progressPct)}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Visual Horizontal Timeline M1-M18 */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900">Línea de tiempo M1–M18</h2>
            <InfoButton
              queVeo="Ves los 9 hitos de implementación del MES desde requisitos (M1–M2) hasta consolidación (M13–M18)."
              paraQueSirve="Sirve para hacer clic en cada hito y cambiar su estado entre Pendiente, En curso y Completado."
            />
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {roadmap.filter((r) => r.estado === 'Completado').length}/{roadmap.length} hitos
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-9">
          {roadmap.map((step) => {
            const stateStyle =
              step.estado === 'Completado'
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                : step.estado === 'En curso'
                  ? 'border-amber-200 bg-amber-50/70 text-amber-800'
                  : 'border-slate-200 bg-slate-50 text-slate-700';

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => cycleRoadmapState(step)}
                className={`flex flex-col justify-between rounded-md border p-3 text-left transition-colors hover:border-slate-300 ${stateStyle}`}
              >
                <div>
                  <div className="font-mono text-[11px] font-bold">{step.plazo}</div>
                  <div className="mt-1 text-xs font-semibold text-slate-900">{step.actividad}</div>
                </div>
                <div className="mt-3 flex items-center gap-1 text-[11px] font-semibold">
                  {step.estado === 'Completado' ? (
                    <CheckCircle2 className="h-3 w-3 shrink-0" />
                  ) : step.estado === 'En curso' ? (
                    <Clock className="h-3 w-3 shrink-0" />
                  ) : (
                    <span className="inline-block h-2 w-2 rounded-xs bg-slate-400" />
                  )}
                  <span>{step.estado}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SideDrawer for Create / Edit KPI */}
      <SideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingId ? 'Editar indicador' : 'Nuevo indicador'}
        subtitle="Metas propuestas al mes 9 y mes 18"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="mb-1 block font-medium text-slate-700">Nombre *</label>
              <input
                type="text"
                required
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Unidad</label>
              <input
                type="text"
                required
                value={form.unidad}
                onChange={(e) => setForm({ ...form, unidad: e.target.value })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F4C81] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Base</label>
              <input
                type="number"
                step="0.1"
                required
                value={form.base}
                onChange={(e) => setForm({ ...form, base: Number(e.target.value) })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F4C81] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Actual</label>
              <input
                type="number"
                step="0.1"
                required
                value={form.actual}
                onChange={(e) => setForm({ ...form, actual: Number(e.target.value) })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F4C81] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Mes 9 (prop.)</label>
              <input
                type="number"
                step="0.1"
                value={form.metaMes9 ?? ''}
                placeholder="Por definir"
                onChange={(e) =>
                  setForm({
                    ...form,
                    metaMes9: e.target.value === '' ? null : Number(e.target.value),
                  })
                }
                className="w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F4C81] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Mes 18 (prop.)</label>
              <input
                type="number"
                step="0.1"
                value={form.metaMes18 ?? ''}
                placeholder="Por definir"
                onChange={(e) =>
                  setForm({
                    ...form,
                    metaMes18: e.target.value === '' ? null : Number(e.target.value),
                  })
                }
                className="w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F4C81] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Dirección</label>
              <select
                value={form.direccion}
                onChange={(e) => setForm({ ...form, direccion: e.target.value as KpiDirection })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
              >
                <option value="higher_better">Mayor es mejor</option>
                <option value="lower_better">Menor es mejor</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Responsable</label>
              <input
                type="text"
                required
                value={form.responsable}
                onChange={(e) => setForm({ ...form, responsable: e.target.value })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#0F4C81] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3B66]"
            >
              {editingId ? 'Guardar' : 'Crear'}
            </button>
          </div>
        </form>
      </SideDrawer>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && onDeleteKpi(deleteTarget.id)}
        title="Eliminar indicador"
        description={`¿Eliminar "${deleteTarget?.nombre}" del seguimiento?`}
        confirmLabel="Eliminar"
      />
    </div>
  );
};
