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
  InventoryItem,
  TechCycle,
  TechImportance,
  TechType,
  TechVigency,
} from '../types/iae';
import { InfoButton } from './InfoButton';
import { ConfirmModal } from './Modals';
import { SideDrawer } from './SideDrawer';
import { RichSiglas, Sigla } from './Sigla';

interface InventoryModuleProps {
  items: InventoryItem[];
  onAdd: (item: Omit<InventoryItem, 'id'>) => void;
  onUpdate: (item: InventoryItem) => void;
  onDelete: (id: string) => void;
}

const TECH_TYPES: TechType[] = ['Producción', 'Información', 'Calidad', 'Gestión'];
const TECH_VIGENCIES: TechVigency[] = ['Alta', 'Media', 'Media-baja', 'Baja'];
const TECH_IMPORTANCES: TechImportance[] = ['Alta', 'Media-alta', 'Media', 'Baja'];
const TECH_CYCLES: TechCycle[] = ['Avance', 'Adaptación', 'Abandono progresivo'];

const emptyForm: Omit<InventoryItem, 'id'> = {
  nombre: '',
  anio: null,
  tipo: 'Producción',
  vigencia: 'Media',
  importancia: 'Alta',
  ciclo: 'Adaptación',
  observacion: '',
  soporteVerificado: false,
};

function VigencyTrafficLight({ vigencia }: { vigencia: TechVigency }) {
  if (vigencia === 'Alta') {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>Alta</span>
      </span>
    );
  }
  if (vigencia === 'Baja') {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-red-700 whitespace-nowrap">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        <span>Baja</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700 whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 shrink-0" />
      <span>{vigencia}</span>
    </span>
  );
}

export const InventoryModule: React.FC<InventoryModuleProps> = ({
  items,
  onAdd,
  onUpdate,
  onDelete,
}) => {
  const [search, setSearch] = useState('');
  const [chipTipo, setChipTipo] = useState<string>('Todos');
  const [chipVigencia, setChipVigencia] = useState<string>('Todas');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<InventoryItem, 'id'>>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchQuery =
        !q ||
        item.nombre.toLowerCase().includes(q) ||
        item.tipo.toLowerCase().includes(q) ||
        item.ciclo.toLowerCase().includes(q);
      const matchTipo = chipTipo === 'Todos' || item.tipo === chipTipo;
      const matchVigencia = chipVigencia === 'Todas' || item.vigencia === chipVigencia;
      return matchQuery && matchTipo && matchVigencia;
    });
  }, [items, search, chipTipo, chipVigencia]);

  const highCount = items.filter((i) => i.vigencia === 'Alta').length;
  const midCount = items.filter((i) => i.vigencia === 'Media' || i.vigencia === 'Media-baja').length;
  const lowCount = items.filter((i) => i.vigencia === 'Baja').length;

  const openNew = () => {
    setEditingId(null);
    setForm(emptyForm);
    setDrawerOpen(true);
  };

  const openEdit = (item: InventoryItem) => {
    setEditingId(item.id);
    setForm({
      nombre: item.nombre,
      anio: item.anio ?? null,
      tipo: item.tipo,
      vigencia: item.vigencia,
      importancia: item.importancia,
      ciclo: item.ciclo,
      observacion: item.observacion,
      soporteVerificado: item.soporteVerificado,
    });
    setDrawerOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre.trim()) return;
    if (editingId) {
      onUpdate({ id: editingId, ...form });
    } else {
      onAdd(form);
    }
    setDrawerOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header Row: <= 4 word title + Info + Single Primary CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-bold text-slate-900">Inventario tecnológico</h1>
          <span className="font-mono text-xs tabular-nums text-slate-500">({items.length})</span>
          <InfoButton
            queVeo="Ves los activos productivos y de gestión clasificados con semáforo de vigencia y etapa del ciclo tecnológico."
            paraQueSirve="Sirve para decidir qué equipos mantener, cuáles adaptar al MES y qué registros manuales retirar."
          />
        </div>

        <button
          type="button"
          onClick={openNew}
          className="no-print inline-flex items-center gap-1.5 rounded-md bg-[#0F4C81] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B3B66] whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          Agregar activo
        </button>
      </div>

      {/* 3 Traffic-Light Counters */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Vigencia alta</span>
          </div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {highCount}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-amber-700">
            <Clock className="h-3.5 w-3.5" />
            <span>Vigencia media</span>
          </div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {midCount}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-red-700">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Vigencia baja</span>
          </div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {lowCount}
          </div>
        </div>
      </div>

      {/* Chip Filters + Search */}
      <div className="no-print space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {['Todos', ...TECH_TYPES].map((tipo) => (
              <button
                key={tipo}
                type="button"
                onClick={() => setChipTipo(tipo)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  chipTipo === tipo
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {tipo}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar activo..."
              className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C81] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
          <span className="mr-1 text-[11px] font-medium text-slate-500">Vigencia:</span>
          {['Todas', ...TECH_VIGENCIES].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setChipVigencia(v)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                chipVigencia === v
                  ? 'bg-[#0F4C81] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Compact Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-10 text-center">
            <span className="text-sm font-medium text-slate-900">Sin activos coincidentes</span>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setChipTipo('Todos');
                setChipVigencia('Todas');
              }}
              className="mt-3 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Activo</th>
                  <th className="px-4 py-3 font-semibold">Tipo</th>
                  <th className="px-4 py-3 font-semibold">Vigencia</th>
                  <th className="px-4 py-3 font-semibold">Importancia</th>
                  <th className="px-4 py-3 font-semibold">Ciclo</th>
                  <th className="px-4 py-3 font-semibold">Soporte</th>
                  <th className="no-print px-4 py-3 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                      <RichSiglas text={item.nombre} />
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{item.tipo}</td>
                    <td className="px-4 py-3">
                      <VigencyTrafficLight vigencia={item.vigencia} />
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{item.importancia}</td>
                    <td
                      className={`px-4 py-3 font-medium whitespace-nowrap ${
                        item.ciclo === 'Avance'
                          ? 'text-emerald-700'
                          : item.ciclo === 'Abandono progresivo'
                            ? 'text-red-700'
                            : 'text-amber-700'
                      }`}
                    >
                      {item.ciclo}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {item.soporteVerificado ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Verificado
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                          <Clock className="h-3.5 w-3.5" />
                          Por verificar
                        </span>
                      )}
                    </td>
                    <td className="no-print px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          aria-label={`Editar ${item.nombre}`}
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Eliminar ${item.nombre}`}
                          className="rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Side Drawer Create/Edit */}
      <SideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingId ? 'Editar activo' : 'Nuevo activo'}
        subtitle="Clasificación por vigencia y ciclo"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">Nombre *</label>
            <input
              type="text"
              required
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej. Extrusora E3 (2025)"
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Tipo</label>
              <select
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value as TechType })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
              >
                {TECH_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Vigencia</label>
              <select
                value={form.vigencia}
                onChange={(e) => setForm({ ...form, vigencia: e.target.value as TechVigency })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
              >
                {TECH_VIGENCIES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Importancia</label>
              <select
                value={form.importancia}
                onChange={(e) =>
                  setForm({ ...form, importancia: e.target.value as TechImportance })
                }
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
              >
                {TECH_IMPORTANCES.map((imp) => (
                  <option key={imp} value={imp}>
                    {imp}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Ciclo</label>
              <select
                value={form.ciclo}
                onChange={(e) => setForm({ ...form, ciclo: e.target.value as TechCycle })}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
              >
                {TECH_CYCLES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">Nota técnica</label>
            <input
              type="text"
              value={form.observacion}
              onChange={(e) => setForm({ ...form, observacion: e.target.value })}
              placeholder="Ej. Verificar estado físico"
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[#0F4C81] focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 pt-1 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={form.soporteVerificado}
              onChange={(e) => setForm({ ...form, soporteVerificado: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-[#0F4C81]"
            />
            Soporte técnico verificado
          </label>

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
              {editingId ? 'Guardar' : 'Agregar'}
            </button>
          </div>
        </form>
      </SideDrawer>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && onDelete(deleteTarget.id)}
        title="Eliminar activo"
        description={`¿Eliminar "${deleteTarget?.nombre}" del inventario?`}
        confirmLabel="Eliminar"
      />
    </div>
  );
};
