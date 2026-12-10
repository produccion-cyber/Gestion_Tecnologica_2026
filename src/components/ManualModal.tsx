import React from 'react';
import { Download } from 'lucide-react';
import { COMPANY_PROFILE } from '../data/initialData';
import {
  downloadUserManualPdf,
  MANUAL_EXPORTS_AND_FAQ,
  MANUAL_INTRO,
  MANUAL_MODULES,
} from '../utils/manualPdf';
import { Modal } from './Modals';
import { GLOSSARY, RichSiglas } from './Sigla';

interface ManualModalProps {
  open: boolean;
  onClose: () => void;
  onDownloaded?: () => void;
}

export const ManualModal: React.FC<ManualModalProps> = ({ open, onClose, onDownloaded }) => {
  const handleDownload = () => {
    downloadUserManualPdf();
    onDownloaded?.();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Manual operativo del aplicativo"
      subtitle={`${COMPANY_PROFILE.nombre} · Instructivo paso a paso`}
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-6 text-xs">
        {/* PDF Download Callout */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="space-y-0.5">
            <div className="font-semibold text-slate-900">
              Guía completa descargable en PDF
            </div>
            <div className="text-slate-600">
              Explica qué hacer paso a paso en cada pestaña, fórmulas internas, alertas, deshacer, respaldos y preguntas frecuentes.
            </div>
          </div>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-md bg-[#0F4C81] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B3B66] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Descargar manual PDF
          </button>
        </div>

        {/* 0. Flujo y reglas generales */}
        <section className="space-y-3">
          <h4 className="border-b border-slate-200 pb-1.5 text-sm font-semibold text-slate-900">
            0. Cómo funciona el aplicativo
          </h4>
          <p className="leading-relaxed text-slate-700">
            <RichSiglas text={MANUAL_INTRO.proposito} />
          </p>
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
            <div className="font-semibold text-slate-900">Flujo recomendado entre módulos</div>
            {MANUAL_INTRO.flujoTrabajo.map((f) => (
              <div key={f} className="text-slate-700">
                <RichSiglas text={f} />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {MANUAL_INTRO.reglasTransversales.map((r) => (
              <div key={r.titulo} className="rounded-md border border-slate-200 p-3">
                <div className="font-semibold text-[#0F4C81]">{r.titulo}</div>
                <div className="mt-1 leading-relaxed text-slate-600">{r.detalle}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Modules 1..5 Action Tables */}
        {MANUAL_MODULES.map((mod) => (
          <section key={mod.id} className="space-y-3">
            <h4 className="border-b border-slate-200 pb-1.5 text-sm font-semibold text-slate-900">
              {mod.titulo}
            </h4>
            <div className="text-slate-700">
              <strong className="text-slate-900">Objetivo:</strong>{' '}
              <RichSiglas text={mod.objetivo} />
            </div>

            <div className="space-y-1 rounded-md bg-slate-50 p-3 text-slate-700">
              <div className="font-semibold text-slate-900">Cómo interpreta y calcula:</div>
              {mod.reglasClave.map((regla) => (
                <div key={regla}>
                  • <RichSiglas text={regla} />
                </div>
              ))}
            </div>

            <div className="overflow-x-auto rounded-md border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-100 text-slate-700">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Qué quieres hacer</th>
                    <th className="px-3 py-2 font-semibold">Pasos en pantalla</th>
                    <th className="px-3 py-2 font-semibold">Qué hace el sistema</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {mod.pasos.map((p) => (
                    <tr key={p.accion} className="align-top">
                      <td className="px-3 py-2.5 font-semibold text-[#0F4C81] whitespace-nowrap">
                        {p.accion}
                      </td>
                      <td className="px-3 py-2.5 text-slate-800">
                        <RichSiglas text={p.comoHacerlo} />
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        <RichSiglas text={p.quePasa} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}

        {/* 6. Exportaciones */}
        <section className="space-y-2.5">
          <h4 className="border-b border-slate-200 pb-1.5 text-sm font-semibold text-slate-900">
            6. Exportaciones, respaldos y restauración
          </h4>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {MANUAL_EXPORTS_AND_FAQ.exportaciones.map((ex) => (
              <div key={ex.opcion} className="rounded-md border border-slate-200 p-3">
                <div className="font-semibold text-[#0F4C81]">{ex.opcion}</div>
                <div className="mt-1 leading-relaxed text-slate-600">
                  <RichSiglas text={ex.uso} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. FAQ */}
        <section className="space-y-2.5">
          <h4 className="border-b border-slate-200 pb-1.5 text-sm font-semibold text-slate-900">
            7. Preguntas frecuentes de operación
          </h4>
          <div className="divide-y divide-slate-200 rounded-md border border-slate-200">
            {MANUAL_EXPORTS_AND_FAQ.faq.map((f) => (
              <div key={f.pregunta} className="p-3">
                <div className="font-semibold text-slate-900">{f.pregunta}</div>
                <div className="mt-1 text-slate-600">
                  <RichSiglas text={f.respuesta} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 8. Glosario */}
        <section className="space-y-2.5">
          <h4 className="border-b border-slate-200 pb-1.5 text-sm font-semibold text-slate-900">
            8. Glosario central de siglas
          </h4>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {Object.entries(GLOSSARY).map(([term, meaning]) => (
              <div
                key={term}
                className="flex items-baseline gap-2 rounded border border-slate-100 bg-slate-50 px-3 py-1.5"
              >
                <span className="font-mono font-semibold text-[#0F4C81] shrink-0">{term}</span>
                <span className="text-slate-600">{meaning}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Modal>
  );
};
