import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Edit2,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  AlertLevel,
  ReviewFrequency,
  SurveillanceCategory,
  SurveillanceItem,
} from '../types/iae';
import { InfoButton } from './InfoButton';
import { ConfirmModal } from './Modals';
import { SideDrawer } from './SideDrawer';
import { RichSiglas, Sigla } from './Sigla';

interface SurveillanceModuleProps {
  items: SurveillanceItem[];
  onAdd: (item: Omit<SurveillanceItem, 'id'>) => void;
  onUpdate: (item: SurveillanceItem) => void;
  onDelete: (id: string) => void;
}

const CATEGORIES: SurveillanceCategory[] = [
  'Benchmarking',
  'Inteligencia Competitiva',
  'Normativa y Sostenibilidad',
  'Vigilancia Tecnológica',
  'Mercado y Competencia',
];

const ALERT_LEVELS: AlertLevel[] = ['Crítica', 'Alta', 'Media', 'Informativa'];
const FREQUENCIES: ReviewFrequency[] = ['Mensual', 'Trimestral'];

const emptyForm: Omit<SurveillanceItem, 'id'> = {
  tema: '',
  categoria: 'Vigilancia Tecnológica',
  trl: 9,
  hallazgo: '',
  implicacion: '',
  limitacion: '',
  responsable: 'Producción / TI',
  frecuencia: 'Mensual',
  nivelAlerta: 'Media',
  fuente: '',
  fechaRegistro: new Date().toISOString().slice(0, 10),
};

function PriorityLabel({ level }: { level: AlertLevel }) {
  if (level === 'Crítica') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 whitespace-nowrap">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        <span>Crítica</span>
      </span>
    );
  }
  if (level === 'Alta') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 whitespace-nowrap">
        <Clock className="h-3.5 w-3.5 shrink-0" />
        <span>Alta</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
      <span>{level}</span>
    </span>
  );
}

export const SurveillanceModule: React.FC<SurveillanceModuleProps> = ({
  items,
  onAdd,
  onUpdate,
  onDelete,
}) => {
  const [search, setSearch] = useState('');
  const [chipAlert, setChipAlert] = useState<string>('Todas');
  const [chipCat, setChipCat] = useState<string>('Todas');

  const [detailItem, setDetailItem] = useState<SurveillanceItem | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<SurveillanceItem, 'id'>>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<SurveillanceItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchQuery =
        !q ||
        item.tema.toLowerCase().includes(q) ||
        item.categoria.toLowerCase().includes(q) ||
        item.fuente.toLowerCase().includes(q);
      const matchAlert = chipAlert === 'Todas' || item.nivelAlerta === chipAlert;
      const matchCat = chipCat === 'Todas' || item.categoria === chipCat;
      return matchQuery && matchAlert && matchCat;
    });
  }, [items, search, chipAlert, chipCat]);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...emptyForm, fechaRegistro: new Date().toISOString().slice(0, 10) });
    setFormOpen(true);
  };

  const openEdit = (item: SurveillanceItem) => {
    setDetailItem(null);
    setEditingId(item.id);
    setForm({
      tema: item.tema,
      categoria: item.categoria,
      trl: item.trl,
      hallazgo: item.hallazgo,
      implicacion: item.implicacion,
      limitacion: item.limitacion,
      responsable: item.responsable,
      frecuencia: item.frecuencia,
      nivelAlerta: item.nivelAlerta,
      fuente: item.fuente,
      fechaRegistro: item.fechaRegistro,
    });
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.tema.trim()) return;
    if (editingId) {
      onUpdate({ id: editingId, ...form });
    } else {
      onAdd(form);
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-bold text-slate-900">Vigilancia e inteligencia</h1>
          <span className="font-mono text-xs tabular-nums text-slate-500">({items.length})</span>
          <InfoButton
            queVeo="Ves las señales competitivas, normativas y tecnológicas ordenadas por prioridad de atención."
            paraQueSirve="Sirve para hacer clic en cualquier tarjeta, revisar su impacto en IAE y escalar alertas."
          />
        </div>

        <button
          type="button"
          onClick={openNew}
          className="no-print inline-flex items-center gap-1.5 rounded-md bg-[#0F4C81] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B3B66] whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          Registrar señal
        </button>
      </div>

      {/* Filters */}
      <div className="no-print space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {['Todas', ...ALERT_LEVELS].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setChipAlert(lvl)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  chipAlert === lvl
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar señal o fuente..."
              className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C81] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
          {['Todas', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setChipCat(cat)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                chipCat === cat
                  ? 'bg-[#0F4C81] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Short Clickable Cards Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white p-10 text-center">
          <span className="text-sm font-medium text-slate-900">Sin señales coincidentes</span>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setChipAlert('Todas');
              setChipCat('Todas');
            }}
            className="mt-3 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => setDetailItem(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setDetailItem(item);
                }
              }}
              className="flex cursor-pointer flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300 hover:bg-slate-50/50 focus-visible:outline-2 focus-visible:outline-[#0F4C81]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <PriorityLabel level={item.nivelAlerta} />
                  {item.trl && (
                    <span className="font-mono text-[11px] font-medium text-slate-500">
                      <Sigla term="TRL" /> {item.trl}
                    </span>
                  )}
                </div>

                <h2 className="mt-2.5 text-sm font-semibold text-slate-900">
                  <RichSiglas text={item.tema} />
                </h2>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                <span>{item.categoria}</span>
                <span aria-hidden="true">·</span>
                <span>{item.frecuencia}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail SideDrawer (Click card to inspect) */}
      <SideDrawer
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.tema ?? ''}
        subtitle={detailItem ? `${detailItem.categoria} · ${detailItem.frecuencia}` : ''}
      >
        {detailItem && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <PriorityLabel level={detailItem.nivelAlerta} />
              {detailItem.trl && (
                <span className="font-mono font-medium text-slate-600">
                  <Sigla term="TRL" /> {detailItem.trl}
                </span>
              )}
            </div>

            <div>
              <span className="font-semibold text-slate-900">Hallazgo</span>
              <p className="mt-1 leading-relaxed text-slate-700">
                <RichSiglas text={detailItem.hallazgo} />
              </p>
            </div>

            <div>
              <span className="font-semibold text-slate-900">
                Implicación (<Sigla term="IAE" />)
              </span>
              <p className="mt-1 leading-relaxed text-slate-700">
                <RichSiglas text={detailItem.implicacion} />
              </p>
            </div>

            {detailItem.limitacion && (
              <div>
                <span className="font-semibold text-slate-900">Limitación</span>
                <p className="mt-1 leading-relaxed text-slate-600">
                  <RichSiglas text={detailItem.limitacion} />
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-[11px] text-slate-600">
              <div>
                <span className="block text-slate-400">Responsable</span>
                <span className="font-medium text-slate-800">
                  <RichSiglas text={detailItem.responsable} />
                </span>
              </div>
              <div>
                <span className="block text-slate-400">Fuente</span>
                <span className="font-medium text-slate-800">{detailItem.fuente || '—'}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => {
                  const target = detailItem;
                  setDetailItem(null);
                  setDeleteTarget(target);
                }}
                className="inline-flex items-center gap-1 rounded-md border border-red-200 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Eliminar
              </button>
              <button
                type="button"
                onClick={() => openEdit(detailItem)}
                className="inline-flex items-center gap-1 rounded-md bg-[#0F4C81] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3B66]"
              >
                <Edit2 className="h-3.5 w-3.5" />
                Editar
              </button>
            </div>
          </div>
        )}
      </SideDrawer>

      {/* Create / Edit SideDrawer */}
      <SideDrawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Editar señal' : 'Nueva señal'}
        subtitle="Vigilancia competitiva y tecnológica"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">Tema *</label>
            <input
              type="text"
              required
              value={form.tema}
              onChange={(e) => setForm({ ...form, tema: e.target.value })}
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Prioridad</label>
              <select
                value={form.nivelAlerta}
                onChange={(e) => setForm({ ...form, nivelAlerta: e.target.value as AlertLevel })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
              >
                {ALERT_LEVELS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Categoría</label>
              <select
                value={form.categoria}
                onChange={(e) =>
                  setForm({ ...form, categoria: e.target.value as SurveillanceCategory })
                }
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">
                <Sigla term="TRL" /> (1–9)
              </label>
              <input
                type="number"
                min={1}
                max={9}
                value={form.trl ?? ''}
                onChange={(e) =>
                  setForm({ ...form, trl: e.target.value ? Number(e.target.value) : null })
                }
                className="w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-xs focus:border-[#0F4C81] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Frecuencia</label>
              <select
                value={form.frecuencia}
                onChange={(e) =>
                  setForm({ ...form, frecuencia: e.target.value as ReviewFrequency })
                }
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
              >
                {FREQUENCIES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Responsable</label>
              <input
                type="text"
                value={form.responsable}
                onChange={(e) => setForm({ ...form, responsable: e.target.value })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">Hallazgo *</label>
            <input
              type="text"
              required
              value={form.hallazgo}
              onChange={(e) => setForm({ ...form, hallazgo: e.target.value })}
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">Implicación</label>
            <input
              type="text"
              value={form.implicacion}
              onChange={(e) => setForm({ ...form, implicacion: e.target.value })}
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">Fuente</label>
            <input
              type="text"
              value={form.fuente}
              onChange={(e) => setForm({ ...form, fuente: e.target.value })}
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#0F4C81] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3B66]"
            >
              {editingId ? 'Guardar' : 'Registrar'}
            </button>
          </div>
        </form>
      </SideDrawer>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && onDelete(deleteTarget.id)}
        title="Eliminar señal"
        description={`¿Eliminar "${deleteTarget?.tema}" de vigilancia?`}
        confirmLabel="Eliminar"
      />
    </div>
  );
};
