export type ModuleId = 'overview' | 'inventory' | 'surveillance' | 'evaluation' | 'tracking';

export type TechType = 'Producción' | 'Información' | 'Calidad' | 'Gestión';
export type TechVigency = 'Alta' | 'Media' | 'Media-baja' | 'Baja';
export type TechImportance = 'Alta' | 'Media-alta' | 'Media' | 'Baja';
export type TechCycle = 'Avance' | 'Adaptación' | 'Abandono progresivo';

export interface InventoryItem {
  id: string;
  nombre: string;
  anio?: number | null;
  tipo: TechType;
  vigencia: TechVigency;
  importancia: TechImportance;
  ciclo: TechCycle;
  observacion: string;
  soporteVerificado: boolean;
}

export type SurveillanceCategory =
  | 'Benchmarking'
  | 'Inteligencia Competitiva'
  | 'Normativa y Sostenibilidad'
  | 'Vigilancia Tecnológica'
  | 'Mercado y Competencia';

export type AlertLevel = 'Crítica' | 'Alta' | 'Media' | 'Informativa';
export type ReviewFrequency = 'Mensual' | 'Trimestral';

export interface SurveillanceItem {
  id: string;
  tema: string;
  categoria: SurveillanceCategory;
  trl: number | null;
  hallazgo: string;
  implicacion: string;
  limitacion: string;
  responsable: string;
  frecuencia: ReviewFrequency;
  nivelAlerta: AlertLevel;
  fuente: string;
  fechaRegistro: string;
}

export interface EvaluationCriterion {
  id: string;
  nombre: string;
  peso: number;
  descripcion: string;
}

export interface EvaluationAlternative {
  id: string;
  codigo: string;
  nombre: string;
  capex: number; // Millones COP
  opex: number; // Millones COP/año
  plazoMeses: number;
  plazoEtiqueta: string;
  paradaMaxHoras: number;
  seleccionada: boolean;
  notas: string;
  scores: Record<string, number>; // criterionId -> 1..5
}

export interface EvaluationConstraints {
  maxCapex: number;
  maxOpex: number;
  maxPlazoMeses: number;
  maxParadaHoras: number;
}

export type KpiDirection = 'higher_better' | 'lower_better';

export interface KpiIndicator {
  id: string;
  nombre: string;
  unidad: string;
  direccion: KpiDirection;
  base: number;
  actual: number;
  metaMes9: number | null; // null = "por definir"
  metaMes18: number | null; // null = "por definir"
  responsable: string;
  frecuencia: string;
  umbralCritico: number;
  nota: string;
  ultimaActualizacion: string;
}

export interface CapexBreakdownItem {
  id: string;
  concepto: string;
  monto: number;
}

export interface RoadmapStep {
  id: string;
  actividad: string;
  plazo: string;
  responsable: string;
  recursos: string;
  riesgo: string;
  estado: 'Completado' | 'En curso' | 'Pendiente';
}

export interface AppState {
  version: string;
  lastModified: string;
  inventory: InventoryItem[];
  surveillance: SurveillanceItem[];
  criteria: EvaluationCriterion[];
  alternatives: EvaluationAlternative[];
  constraints: EvaluationConstraints;
  kpis: KpiIndicator[];
  capexBreakdown: CapexBreakdownItem[];
  roadmap: RoadmapStep[];
}

export interface SystemAlert {
  id: string;
  modulo: ModuleId;
  moduloLabel: string;
  nivel: 'Crítica' | 'Alta' | 'Media';
  titulo: string;
  detalle: string;
}
