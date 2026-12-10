import React, { useState } from 'react';
import { EvaluationAlternative, EvaluationCriterion } from '../types/iae';
import { computeTco3Years, computeWeightedScore } from '../utils/calculations';
import { RichSiglas, Sigla } from './Sigla';

export const EvaluationComparisonChart: React.FC<{
  alternatives: EvaluationAlternative[];
  criteria: EvaluationCriterion[];
  maxCapex: number;
  winnerId: string;
}> = ({ alternatives, criteria, maxCapex, winnerId }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const scored = alternatives.map((a) => ({
    ...a,
    score: computeWeightedScore(a, criteria),
    tco: computeTco3Years(a.capex, a.opex),
  }));

  const maxTco = Math.max(maxCapex, ...scored.map((s) => s.tco), 1);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Weighted Score Bars */}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">Puntaje ponderado (1–5)</h2>
          <span className="text-[11px] text-slate-500">Mayor = mejor</span>
        </div>

        <div className="space-y-4">
          {scored.map((item) => {
            const widthPct = Math.min(100, (item.score / 5) * 100);
            const isWinner = item.id === winnerId;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-800">
                    {item.codigo}. <RichSiglas text={item.nombre} />
                  </span>
                  <span className="font-mono font-bold tabular-nums text-slate-900">
                    {item.score.toFixed(2).replace('.', ',')}/5
                  </span>
                </div>
                <div className="relative h-4 w-full overflow-hidden rounded-sm bg-slate-100">
                  <div
                    className="h-full transition-all duration-200"
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: isWinner ? '#0F4C81' : '#94A3B8',
                    }}
                  />
                </div>
                {hoveredId === item.id && (
                  <div className="rounded bg-slate-900 px-2.5 py-1.5 text-[11px] text-white">
                    <span className="font-semibold">CAPEX</span> (Inversión inicial): {item.capex} M ·{' '}
                    <span className="font-semibold">OPEX</span> (Gasto operativo anual): {item.opex} M ·{' '}
                    <span className="font-semibold">TCO</span> (Costo 3 años): {item.capex + 3 * item.opex} M ·{' '}
                    {item.plazoEtiqueta}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* CAPEX vs TCO Bars */}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">
            <Sigla term="CAPEX" /> y <Sigla term="TCO" /> (<Sigla term="M" /> <Sigla term="COP" />)
          </h2>
          <div className="flex items-center gap-3 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#0F4C81]" />
              <Sigla term="CAPEX" />
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-xs bg-slate-300" />
              <Sigla term="TCO" />
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {scored.map((item) => {
            const capexPct = (item.capex / maxTco) * 100;
            const tcoPct = (item.tco / maxTco) * 100;
            const overCapex = item.capex > maxCapex;

            return (
              <div key={item.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-800">
                    {item.codigo}. <RichSiglas text={item.nombre} />
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-600">
                    {item.capex} / {item.tco} <Sigla term="M" /> · {item.plazoEtiqueta}
                  </span>
                </div>
                <div className="relative h-4 w-full overflow-hidden rounded-sm bg-slate-100">
                  <div
                    className="absolute inset-y-0 left-0 bg-slate-300 transition-all duration-200"
                    style={{ width: `${tcoPct}%` }}
                  />
                  <div
                    className="absolute inset-y-0 left-0 transition-all duration-200"
                    style={{
                      width: `${capexPct}%`,
                      backgroundColor: overCapex ? '#B91C1C' : '#0F4C81',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
