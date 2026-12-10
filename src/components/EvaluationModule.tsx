import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit2,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  CapexBreakdownItem,
  EvaluationAlternative,
  EvaluationConstraints,
  EvaluationCriterion,
} from '../types/iae';
import {
  computeTco3Years,
  computeWeightedScore,
  formatEsNumber,
} from '../utils/calculations';
import { EvaluationComparisonChart } from './Charts';
import { InfoButton } from './InfoButton';
import { ConfirmModal } from './Modals';
import { SideDrawer } from './SideDrawer';
import { RichSiglas, Sigla } from './Sigla';

interface EvaluationModuleProps {
  criteria: EvaluationCriterion[];
  alternatives: EvaluationAlternative[];
  constraints: EvaluationConstraints;
  capexBreakdown: CapexBreakdownItem[];
  onUpdateScore: (altId: string, criterionId: string, score: number) => void;
  onUpdateCriterionWeight: (criterionId: string, peso: number) => void;
  onSelectAlternative: (altId: string) => void;
  onAddAlternative: (alt: Omit<EvaluationAlternative, 'id'>) => void;
  onUpdateAlternative: (alt: EvaluationAlternative) => void;
  onDeleteAlternative: (id: string) => void;
  onAddCriterion: (crit: Omit<EvaluationCriterion, 'id'>) => void;
  onUpdateCriterion: (crit: EvaluationCriterion) => void;
  onDeleteCriterion: (id: string) => void;
  onResetWeights: () => void;
}

export const EvaluationModule: React.FC<EvaluationModuleProps> = ({
  criteria,
  alternatives,
  constraints,
  capexBreakdown,
  onUpdateScore,
  onUpdateCriterionWeight,
  onSelectAlternative,
  onAddAlternative,
  onUpdateAlternative,
  onDeleteAlternative,
  onAddCriterion,
  onUpdateCriterion,
  onDeleteCriterion,
  onResetWeights,
}) => {
  const [altDrawerOpen, setAltDrawerOpen] = useState(false);
  const [editingAlt, setEditingAlt] = useState<EvaluationAlternative | null>(null);
  const [altForm, setAltForm] = useState({
    codigo: '',
    nombre: '',
    capex: 500,
    opex: 60,
    plazoMeses: 6,
    plazoEtiqueta: '6 meses',
    paradaMaxHoras: 16,
    notas: '',
  });

  const [critDrawerOpen, setCritDrawerOpen] = useState(false);
  const [editingCrit, setEditingCrit] = useState<EvaluationCriterion | null>(null);
  const [critForm, setCritForm] = useState({
    nombre: '',
    peso: 10,
    descripcion: '',
  });

  const [deleteAltTarget, setDeleteAltTarget] = useState<EvaluationAlternative | null>(null);
  const [deleteCritTarget, setDeleteCritTarget] = useState<EvaluationCriterion | null>(null);

  const totalWeight = criteria.reduce((sum, c) => sum + c.peso, 0);
  const totalCapexBreakdown = capexBreakdown.reduce((sum, c) => sum + c.monto, 0);

  const ranked = [...alternatives]
    .map((alt) => ({
      alt,
      score: computeWeightedScore(alt, criteria),
      tco: computeTco3Years(alt.capex, alt.opex),
    }))
    .sort((a, b) => b.score - a.score);

  const liveWinner = ranked[0];
  const selectedAlt = alternatives.find((a) => a.seleccionada);
  const winnerChanged = Boolean(
    liveWinner && selectedAlt && liveWinner.alt.id !== selectedAlt.id
  );

  const openNewAlt = () => {
    setEditingAlt(null);
    setAltForm({
      codigo: String.fromCharCode(65 + alternatives.length),
      nombre: '',
      capex: 450,
      opex: 50,
      plazoMeses: 6,
      plazoEtiqueta: '6 meses',
      paradaMaxHoras: 16,
      notas: '',
    });
    setAltDrawerOpen(true);
  };

  const openEditAlt = (alt: EvaluationAlternative) => {
    setEditingAlt(alt);
    setAltForm({
      codigo: alt.codigo,
      nombre: alt.nombre,
      capex: alt.capex,
      opex: alt.opex,
      plazoMeses: alt.plazoMeses,
      plazoEtiqueta: alt.plazoEtiqueta,
      paradaMaxHoras: alt.paradaMaxHoras,
      notas: alt.notas,
    });
    setAltDrawerOpen(true);
  };

  const handleSaveAlt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!altForm.nombre.trim()) return;
    if (editingAlt) {
      onUpdateAlternative({ ...editingAlt, ...altForm });
    } else {
      const defaultScores: Record<string, number> = {};
      criteria.forEach((c) => {
        defaultScores[c.id] = 3;
      });
      onAddAlternative({
        ...altForm,
        seleccionada: false,
        scores: defaultScores,
      });
    }
    setAltDrawerOpen(false);
  };

  const openNewCrit = () => {
    setEditingCrit(null);
    setCritForm({ nombre: '', peso: 10, descripcion: '' });
    setCritDrawerOpen(true);
  };

  const openEditCrit = (crit: EvaluationCriterion) => {
    setEditingCrit(crit);
    setCritForm({ nombre: crit.nombre, peso: crit.peso, descripcion: crit.descripcion });
    setCritDrawerOpen(true);
  };

  const handleSaveCrit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!critForm.nombre.trim()) return;
    if (editingCrit) {
      onUpdateCriterion({ ...editingCrit, ...critForm });
    } else {
      onAddCriterion(critForm);
    }
    setCritDrawerOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-bold text-slate-900">Evaluación de alternativas</h1>
          <InfoButton
            queVeo="Ves barras comparando IoT, Visión y MES más una matriz donde puedes mover pesos y puntajes en vivo."
            paraQueSirve="Sirve para comprobar la sensibilidad de la decisión frente a topes de CAPEX, OPEX y tiempo."
          />
        </div>

        <button
          type="button"
          onClick={openNewAlt}
          className="no-print inline-flex items-center gap-1.5 rounded-md bg-[#0F4C81] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B3B66] whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          Nueva alternativa
        </button>
      </div>

      {/* Live Winner Changed Notice / Weight Notice */}
      {winnerChanged && liveWinner && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
            <span>
              Cambió el ganador: <strong>{liveWinner.alt.codigo}. <RichSiglas text={liveWinner.alt.nombre} /></strong> lidera con{' '}
              <span className="font-mono font-bold">{liveWinner.score.toFixed(2).replace('.', ',')}/5</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectAlternative(liveWinner.alt.id)}
            className="rounded-md bg-amber-800 px-3 py-1 text-[11px] font-semibold text-white hover:bg-amber-900 whitespace-nowrap"
          >
            Fijar como ganadora
          </button>
        </div>
      )}

      {totalWeight !== 100 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-700" />
            <span>
              Los pesos suman <strong className="font-mono">{totalWeight}%</strong> (deben sumar 100%).
            </span>
          </div>
          <button
            type="button"
            onClick={onResetWeights}
            className="inline-flex items-center gap-1 rounded-md border border-red-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-800 hover:bg-red-50"
          >
            <RotateCcw className="h-3 w-3" />
            Restablecer pesos
          </button>
        </div>
      )}

      {/* Comparison Bars */}
      <EvaluationComparisonChart
        alternatives={alternatives}
        criteria={criteria}
        maxCapex={constraints.maxCapex}
        winnerId={liveWinner?.alt.id ?? ''}
      />

      {/* Compact Economic Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Alternativa</th>
                <th className="px-4 py-3 text-right font-semibold">
                  <Sigla term="CAPEX" /> (<Sigla term="M" />)
                </th>
                <th className="px-4 py-3 text-right font-semibold">
                  <Sigla term="OPEX" /> (<Sigla term="M" />)
                </th>
                <th className="px-4 py-3 text-right font-semibold">
                  <Sigla term="TCO" /> (<Sigla term="M" />)
                </th>
                <th className="px-4 py-3 font-semibold">Plazo</th>
                <th className="px-4 py-3 text-right font-semibold">Puntaje</th>
                <th className="px-4 py-3 font-semibold">Estado</th>
                <th className="no-print px-4 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {ranked.map(({ alt, score, tco }) => {
                const ok =
                  alt.capex <= constraints.maxCapex &&
                  alt.opex <= constraints.maxOpex &&
                  alt.plazoMeses <= constraints.maxPlazoMeses &&
                  alt.paradaMaxHoras <= constraints.maxParadaHoras;
                const isWinner = liveWinner?.alt.id === alt.id;

                return (
                  <tr key={alt.id} className={isWinner ? 'bg-sky-50/40' : 'hover:bg-slate-50/70'}>
                    <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                      {alt.codigo}. <RichSiglas text={alt.nombre} />
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-800">
                      {alt.capex}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-800">
                      {alt.opex}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-slate-900">
                      {tco}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                      {alt.plazoEtiqueta}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm font-bold tabular-nums text-[#0F4C81]">
                      {score.toFixed(2).replace('.', ',')}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {ok ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {isWinner ? 'Ganadora' : 'Viable'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-red-700">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Excede tope
                        </span>
                      )}
                    </td>
                    <td className="no-print px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditAlt(alt)}
                          aria-label={`Editar ${alt.nombre}`}
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        {alternatives.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setDeleteAltTarget(alt)}
                            aria-label={`Eliminar ${alt.nombre}`}
                            className="rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Editable Multicriteria Matrix */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900">Matriz de pesos (en vivo)</h2>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              Total: {totalWeight}%
            </span>
          </div>
          <div className="no-print flex items-center gap-2">
            <button
              type="button"
              onClick={onResetWeights}
              className="rounded border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
            >
              Restablecer pesos
            </button>
            <button
              type="button"
              onClick={openNewCrit}
              className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
            >
              <Plus className="h-3 w-3" />
              Criterio
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Criterio</th>
                <th className="px-4 py-3 font-semibold">Peso editable (%)</th>
                {alternatives.map((alt) => (
                  <th key={alt.id} className="px-4 py-3 text-center font-semibold whitespace-nowrap">
                    {alt.codigo}. <RichSiglas text={alt.nombre} />
                  </th>
                ))}
                <th className="no-print px-4 py-3 text-right font-semibold">Editar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {criteria.map((crit) => (
                <tr key={crit.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 font-medium text-slate-900 whitespace-nowrap">
                    <RichSiglas text={crit.nombre} />
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="range"
                        min={0}
                        max={50}
                        step={5}
                        aria-label={`Peso deslizable de ${crit.nombre}`}
                        value={crit.peso}
                        onChange={(e) =>
                          onUpdateCriterionWeight(crit.id, Number(e.target.value))
                        }
                        className="w-24 accent-[#0F4C81]"
                      />
                      <input
                        type="number"
                        min={0}
                        max={100}
                        aria-label={`Peso numérico de ${crit.nombre}`}
                        value={crit.peso}
                        onChange={(e) =>
                          onUpdateCriterionWeight(
                            crit.id,
                            Math.max(0, Math.min(100, Number(e.target.value) || 0))
                          )
                        }
                        className="w-14 rounded border border-slate-200 px-2 py-1 text-right font-mono text-xs font-semibold tabular-nums text-slate-900 focus:border-[#0F4C81] focus:outline-none"
                      />
                    </div>
                  </td>
                  {alternatives.map((alt) => (
                    <td key={alt.id} className="px-4 py-2.5 text-center">
                      <select
                        aria-label={`${crit.nombre} para ${alt.nombre}`}
                        value={alt.scores[crit.id] ?? 3}
                        onChange={(e) =>
                          onUpdateScore(alt.id, crit.id, Number(e.target.value))
                        }
                        className="rounded border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-slate-900 focus:border-[#0F4C81] focus:outline-none"
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </td>
                  ))}
                  <td className="no-print px-4 py-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditCrit(crit)}
                        aria-label={`Editar ${crit.nombre}`}
                        className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      {criteria.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setDeleteCritTarget(crit)}
                          aria-label={`Eliminar ${crit.nombre}`}
                          className="rounded p-1 text-slate-500 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compact CAPEX Breakdown */}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Desglose <Sigla term="CAPEX" /> (<Sigla term="MES" />)
          </h2>
          <span className="font-mono text-xs font-semibold tabular-nums text-slate-700">
            {totalCapexBreakdown} / {constraints.maxCapex} <Sigla term="M" /> <Sigla term="COP" />
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          {capexBreakdown.map((item) => (
            <div key={item.id} className="rounded border border-slate-200 bg-slate-50 p-3">
              <div className="truncate text-[11px] text-slate-600">
                <RichSiglas text={item.concepto} />
              </div>
              <div className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900">
                {formatEsNumber(item.monto)} <Sigla term="M" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Alternative SideDrawer */}
      <SideDrawer
        open={altDrawerOpen}
        onClose={() => setAltDrawerOpen(false)}
        title={editingAlt ? 'Editar alternativa' : 'Nueva alternativa'}
        subtitle="Topes: CAPEX ≤ 750 M · OPEX ≤ 100 M"
      >
        <form onSubmit={handleSaveAlt} className="space-y-4 text-xs">
          <div className="grid grid-cols-4 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Código</label>
              <input
                type="text"
                required
                value={altForm.codigo}
                onChange={(e) => setAltForm({ ...altForm, codigo: e.target.value })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F4C81] focus:outline-none"
              />
            </div>
            <div className="col-span-3">
              <label className="mb-1 block font-medium text-slate-700">Nombre *</label>
              <input
                type="text"
                required
                value={altForm.nombre}
                onChange={(e) => setAltForm({ ...altForm, nombre: e.target.value })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">
                <Sigla term="CAPEX" /> (<Sigla term="M" />)
              </label>
              <input
                type="number"
                required
                min={0}
                value={altForm.capex}
                onChange={(e) => setAltForm({ ...altForm, capex: Number(e.target.value) })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F4C81] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">
                <Sigla term="OPEX" /> (<Sigla term="M" />)
              </label>
              <input
                type="number"
                required
                min={0}
                value={altForm.opex}
                onChange={(e) => setAltForm({ ...altForm, opex: Number(e.target.value) })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F4C81] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Plazo (meses)</label>
              <input
                type="number"
                required
                min={1}
                step={0.5}
                value={altForm.plazoMeses}
                onChange={(e) => setAltForm({ ...altForm, plazoMeses: Number(e.target.value) })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F4C81] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Etiqueta plazo</label>
              <input
                type="text"
                value={altForm.plazoEtiqueta}
                onChange={(e) => setAltForm({ ...altForm, plazoEtiqueta: e.target.value })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">Parada máxima (h)</label>
            <input
              type="number"
              required
              min={0}
              value={altForm.paradaMaxHoras}
              onChange={(e) => setAltForm({ ...altForm, paradaMaxHoras: Number(e.target.value) })}
              className="w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F4C81] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => setAltDrawerOpen(false)}
              className="rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#0F4C81] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3B66]"
            >
              Guardar
            </button>
          </div>
        </form>
      </SideDrawer>

      {/* Criterion SideDrawer */}
      <SideDrawer
        open={critDrawerOpen}
        onClose={() => setCritDrawerOpen(false)}
        title={editingCrit ? 'Editar criterio' : 'Nuevo criterio'}
        subtitle="Ponderación multicriterio"
      >
        <form onSubmit={handleSaveCrit} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">Nombre *</label>
            <input
              type="text"
              required
              value={critForm.nombre}
              onChange={(e) => setCritForm({ ...critForm, nombre: e.target.value })}
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">Peso (%)</label>
            <input
              type="number"
              required
              min={0}
              max={100}
              value={critForm.peso}
              onChange={(e) => setCritForm({ ...critForm, peso: Number(e.target.value) })}
              className="w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F4C81] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => setCritDrawerOpen(false)}
              className="rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#0F4C81] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3B66]"
            >
              Guardar
            </button>
          </div>
        </form>
      </SideDrawer>

      <ConfirmModal
        open={Boolean(deleteAltTarget)}
        onClose={() => setDeleteAltTarget(null)}
        onConfirm={() => deleteAltTarget && onDeleteAlternative(deleteAltTarget.id)}
        title="Eliminar alternativa"
        description={`¿Eliminar "${deleteAltTarget?.nombre}"?`}
        confirmLabel="Eliminar"
      />

      <ConfirmModal
        open={Boolean(deleteCritTarget)}
        onClose={() => setDeleteCritTarget(null)}
        onConfirm={() => deleteCritTarget && onDeleteCriterion(deleteCritTarget.id)}
        title="Eliminar criterio"
        description={`¿Eliminar criterio "${deleteCritTarget?.nombre}"?`}
        confirmLabel="Eliminar"
      />
    </div>
  );
};
