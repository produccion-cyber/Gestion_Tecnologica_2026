import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { AppState, ModuleId, SystemAlert } from '../types/iae';
import {
  computeTco3Years,
  computeWeightedScore,
  formatEsNumber,
} from '../utils/calculations';
import { InfoButton } from './InfoButton';
import { RichSiglas, Sigla } from './Sigla';

interface ExecutiveOverviewProps {
  state: AppState;
  alerts: SystemAlert[];
  onNavigate: (module: ModuleId) => void;
}

export const ExecutiveOverview: React.FC<ExecutiveOverviewProps> = ({
  state,
  alerts,
  onNavigate,
}) => {
  const selectedAlt =
    state.alternatives.find((a) => a.seleccionada) || state.alternatives[state.alternatives.length - 1];
  const selectedScore = selectedAlt ? computeWeightedScore(selectedAlt, state.criteria) : 4.0;
  const selectedTco = selectedAlt ? computeTco3Years(selectedAlt.capex, selectedAlt.opex) : 990;

  const capexPct = selectedAlt
    ? Math.min(100, Math.round((selectedAlt.capex / state.constraints.maxCapex) * 100))
    : 96;
  const opexPct = selectedAlt
    ? Math.min(100, Math.round((selectedAlt.opex / state.constraints.maxOpex) * 100))
    : 90;

  const traceKpi = state.kpis.find((k) => k.id === 'kpi-1') ?? state.kpis[0];
  const oeeKpi = state.kpis.find((k) => k.id === 'kpi-2') ?? state.kpis[1];
  const wasteKpi = state.kpis.find((k) => k.id === 'kpi-3') ?? state.kpis[2];
  const stopsKpi = state.kpis.find((k) => k.id === 'kpi-4') ?? state.kpis[3];

  const cards = [
    {
      id: 'trace',
      label: 'Trazabilidad',
      actual: traceKpi ? `${formatEsNumber(traceKpi.actual)} min` : '155 min',
      target: traceKpi?.metaMes9 !== null && traceKpi?.metaMes9 !== undefined
        ? `${formatEsNumber(traceKpi.metaMes9)} min`
        : '29 min',
      sub: 'Meta mes 9 (propuesta)',
      lowerIsBetter: true,
      critical: traceKpi ? traceKpi.actual > traceKpi.umbralCritico : true,
    },
    {
      id: 'oee',
      label: 'OEE',
      isSigla: 'OEE' as const,
      actual: oeeKpi ? `${formatEsNumber(oeeKpi.actual)}%` : '61%',
      target: oeeKpi?.metaMes18 !== null && oeeKpi?.metaMes18 !== undefined
        ? `${formatEsNumber(oeeKpi.metaMes18)}%`
        : '75%',
      sub: 'Meta mes 18 (propuesta)',
      lowerIsBetter: false,
      critical: oeeKpi ? oeeKpi.actual < oeeKpi.umbralCritico : true,
    },
    {
      id: 'waste',
      label: 'Desperdicio',
      actual: wasteKpi ? `${formatEsNumber(wasteKpi.actual)}%` : '8,9%',
      target: wasteKpi?.metaMes18 !== null && wasteKpi?.metaMes18 !== undefined
        ? `${formatEsNumber(wasteKpi.metaMes18)}%`
        : '5,5%',
      sub: 'Meta mes 18 (propuesta)',
      lowerIsBetter: true,
      critical: wasteKpi ? wasteKpi.actual > wasteKpi.umbralCritico : true,
    },
    {
      id: 'stops',
      label: 'Paradas',
      actual: stopsKpi ? `${formatEsNumber(stopsKpi.actual)}%` : '12,4%',
      target: stopsKpi?.metaMes18 !== null && stopsKpi?.metaMes18 !== undefined
        ? `${formatEsNumber(stopsKpi.metaMes18)}%`
        : '7%',
      sub: 'Meta mes 18 (propuesta)',
      lowerIsBetter: true,
      critical: stopsKpi ? stopsKpi.actual > stopsKpi.umbralCritico : true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Main Hero Decision Card */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Decisión tecnológica</span>
              <span aria-hidden="true">·</span>
              <span>
                <Sigla term="IAE" /> (160 emp · 42.000 <Sigla term="M" /> <Sigla term="COP" />)
              </span>
              <InfoButton
                queVeo="Ves la iniciativa tecnológica priorizada para IAE junto con su puntaje ponderado y uso de presupuesto CAPEX y OPEX."
                paraQueSirve="Sirve para validar en cinco segundos que la solución cumple los topes financieros y responde a las cuatro brechas críticas."
              />
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              <RichSiglas text={selectedAlt ? selectedAlt.nombre : 'MES integrado al ERP'} />
            </h1>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-sm">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs text-slate-500">Puntaje</span>
                <span className="font-mono text-2xl font-bold tabular-nums text-[#0F4C81]">
                  {selectedScore.toFixed(2).replace('.', ',')}/5
                </span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs text-slate-500">
                  <Sigla term="TCO" />
                </span>
                <span className="font-mono text-lg font-semibold tabular-nums text-slate-900">
                  {selectedTco} <Sigla term="M" />
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Dentro de topes</span>
              </div>
            </div>
          </div>

          {/* Single Primary CTA */}
          <button
            type="button"
            onClick={() => onNavigate('evaluation')}
            className="no-print inline-flex items-center justify-center gap-2 rounded-md bg-[#0F4C81] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#0B3B66] whitespace-nowrap shrink-0"
          >
            Ajustar evaluación <Sigla term="MES" className="border-white/50 text-white" />
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* CAPEX & OPEX Gauges */}
        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-medium text-slate-600">
                <Sigla term="CAPEX" />
              </span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {selectedAlt?.capex ?? 720} de {state.constraints.maxCapex} <Sigla term="M" />{' '}
                <span className="text-slate-500">({capexPct}%)</span>
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-sm bg-slate-100">
              <div
                className="h-full bg-[#0F4C81] transition-all duration-300"
                style={{ width: `${capexPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-medium text-slate-600">
                <Sigla term="OPEX" />
              </span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {selectedAlt?.opex ?? 90} de {state.constraints.maxOpex} <Sigla term="M" />{' '}
                <span className="text-slate-500">({opexPct}%)</span>
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-sm bg-slate-100">
              <div
                className="h-full bg-[#0F4C81] transition-all duration-300"
                style={{ width: `${opexPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4 KPI Target Cards (Actual -> Meta) */}
      <section aria-label="Indicadores clave" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => onNavigate('tracking')}
            className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300 hover:bg-slate-50/50"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                {card.isSigla ? <Sigla term={card.isSigla} /> : card.label}
              </span>
              {card.critical ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Brecha
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  En meta
                </span>
              )}
            </div>

            <div className="mt-4 flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-bold tabular-nums text-slate-900">
                {card.actual}
              </span>
              <span className="text-slate-400" aria-hidden="true">
                →
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-lg font-semibold tabular-nums text-[#0F4C81]">
                {card.lowerIsBetter ? (
                  <TrendingDown className="h-4 w-4" />
                ) : (
                  <TrendingUp className="h-4 w-4" />
                )}
                {card.target}
              </span>
            </div>

            <span className="mt-2 text-[11px] text-slate-500">{card.sub}</span>
          </button>
        ))}
      </section>

      {/* Compact Alerts Strip & Module Shortcuts */}
      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900">Alertas activas</h2>
            <span className="font-mono text-xs tabular-nums text-slate-500">({alerts.length})</span>
          </div>
          <InfoButton
            queVeo="Ves las desviaciones críticas detectadas en inventario, vigilancia, pesos de evaluación e indicadores."
            paraQueSirve="Sirve para ir directo al módulo que requiere ajuste inmediato."
          />
        </div>

        {alerts.length === 0 ? (
          <div className="flex items-center gap-2 px-5 py-4 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            <span>Sin alertas críticas activas</span>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {alerts.slice(0, 5).map((al) => (
              <button
                key={al.id}
                type="button"
                onClick={() => onNavigate(al.modulo)}
                className="flex w-full items-center justify-between gap-4 px-5 py-3 text-left transition-colors hover:bg-slate-50"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <AlertTriangle
                    className={`h-4 w-4 shrink-0 ${
                      al.nivel === 'Crítica' ? 'text-red-700' : 'text-amber-700'
                    }`}
                  />
                  <span
                    className={`text-xs font-semibold shrink-0 ${
                      al.nivel === 'Crítica' ? 'text-red-700' : 'text-amber-700'
                    }`}
                  >
                    {al.nivel}
                  </span>
                  <span className="truncate text-xs font-medium text-slate-900">
                    <RichSiglas text={al.titulo} />
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0F4C81] whitespace-nowrap shrink-0">
                  {al.moduloLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
