import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export const GLOSSARY = {
  IAE: 'Industrias Andinas de Empaques',
  OEE: 'Eficiencia General de los Equipos',
  OTIF: 'Entregas a tiempo y completas',
  MES: 'Sistema de Ejecución de Manufactura',
  ERP: 'Planificación de Recursos Empresariales',
  IoT: 'Internet de las Cosas',
  CAPEX: 'Inversión inicial',
  OPEX: 'Gasto operativo anual',
  TCO: 'Costo total de propiedad (3 años)',
  TRL: 'Nivel de madurez tecnológica (1 a 9)',
  TI: 'Tecnologías de la Información',
  'I+D+i': 'Investigación, desarrollo e innovación',
  IA: 'Inteligencia artificial',
  PT: 'Producto terminado',
  COP: 'Pesos colombianos',
  M: 'Millones',
  CSV: 'Formato de archivo de tabla (valores separados por comas)',
  JSON: 'Formato de archivo de respaldo de datos',
  PDF: 'Formato de documento portátil para impresión',
} as const;

export type SiglaKey = keyof typeof GLOSSARY;

interface SiglaProps {
  term: SiglaKey;
  children?: React.ReactNode;
  className?: string;
}

export const Sigla: React.FC<SiglaProps> = ({ term, children, className = '' }) => {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const tooltipId = useId();

  const meaning = GLOSSARY[term];

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const estimatedWidth = 230;
    const left = Math.min(
      window.innerWidth - estimatedWidth / 2 - 12,
      Math.max(estimatedWidth / 2 + 12, rect.left + rect.width / 2)
    );
    const placeBelow = rect.top < 64;
    const top = placeBelow ? rect.bottom + 8 : rect.top - 8;
    setCoords({ top, left });
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleScroll = () => updatePosition();

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleEsc);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleScroll);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleEsc);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleScroll);
    };
  }, [open]);

  const placeBelow = triggerRef.current
    ? triggerRef.current.getBoundingClientRect().top < 64
    : false;

  return (
    <>
      <span
        ref={triggerRef}
        tabIndex={0}
        role="button"
        aria-describedby={open ? tooltipId : undefined}
        aria-label={`${term}: ${meaning}`}
        onMouseEnter={() => {
          updatePosition();
          setOpen(true);
        }}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => {
          updatePosition();
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onClick={(e) => {
          e.stopPropagation();
          updatePosition();
          setOpen((prev) => !prev);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            updatePosition();
            setOpen((prev) => !prev);
          }
        }}
        className={`inline border-b border-dotted border-current/60 cursor-help focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C81] ${className}`}
      >
        {children ?? term}
      </span>

      {open &&
        coords &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            style={{
              position: 'fixed',
              left: `${coords.left}px`,
              top: `${coords.top}px`,
              transform: placeBelow ? 'translate(-50%, 0)' : 'translate(-50%, -100%)',
            }}
            className="pointer-events-none z-[90] max-w-[240px] rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-center text-[11px] leading-snug font-normal text-white shadow-lg"
          >
            <span className="font-semibold">{term}:</span> {meaning}
          </div>,
          document.body
        )}
    </>
  );
};

const SIGLA_PATTERN =
  /(I\+D\+i|\b(?:IAE|OEE|OTIF|MES|ERP|IoT|CAPEX|OPEX|TCO|TRL|TI|IA|PT|COP|CSV|JSON|PDF)\b|(?<=\d\s)M\b|\bM(?=\)))/g;

export const RichSiglas: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  const regex = new RegExp(SIGLA_PATTERN.source, 'g');
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0] as SiglaKey;
    if (token in GLOSSARY) {
      parts.push(<Sigla key={`${match.index}-${token}`} term={token} />);
    } else {
      parts.push(token);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <>{parts}</>;
};
