import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { RichSiglas } from './Sigla';

interface OnboardingTourProps {
  open: boolean;
  onDismiss: () => void;
  onGoToTab: (tab: 'overview' | 'evaluation' | 'tracking') => void;
}

const STEPS = [
  {
    title: 'Siglas y lectura rápida',
    body: 'Toca o pasa el cursor sobre cualquier sigla subrayada (MES, OEE, CAPEX) y usa el botón ⓘ para ver qué mide cada bloque.',
    tab: 'overview' as const,
  },
  {
    title: 'Matriz en vivo',
    body: 'En Evaluación ajusta pesos o puntajes entre IoT, Visión y MES; el aplicativo recalcula el ranking y avisa si cambia el ganador.',
    tab: 'evaluation' as const,
  },
  {
    title: 'Metas M1–M18 y respaldo',
    body: 'En Seguimiento actualiza los indicadores y exporta todo en PDF, Excel, CSV o respaldo JSON sin conexión ni servidor.',
    tab: 'tracking' as const,
  },
];

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  open,
  onDismiss,
  onGoToTab,
}) => {
  const [stepIndex, setStepIndex] = useState(0);

  if (!open) return null;

  const current = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      onDismiss();
    } else {
      const nextIdx = stepIndex + 1;
      setStepIndex(nextIdx);
      onGoToTab(STEPS[nextIdx].tab);
    }
  };

  return (
    <div className="no-print mb-6 rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-mono font-semibold text-[#0F4C81]">
              Paso {stepIndex + 1} de {STEPS.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-slate-900">{current.title}</span>
          </div>
          <div className="text-xs text-slate-600">
            <RichSiglas text={current.body} />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 whitespace-nowrap"
          >
            <X className="h-3.5 w-3.5" />
            Omitir
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0F4C81] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0B3B66] whitespace-nowrap"
          >
            {isLast ? 'Finalizar' : 'Siguiente'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
