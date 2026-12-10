import {
  AppState,
  EvaluationAlternative,
  EvaluationCriterion,
  KpiIndicator,
  SystemAlert,
} from '../types/iae';

export function computeWeightedScore(
  alternative: EvaluationAlternative,
  criteria: EvaluationCriterion[]
): number {
  const totalWeight = criteria.reduce((acc, c) => acc + c.peso, 0);
  if (totalWeight <= 0) return 0;
  const weightedSum = criteria.reduce((acc, c) => {
    const score = alternative.scores[c.id] ?? 0;
    return acc + score * c.peso;
  }, 0);
  return weightedSum / totalWeight;
}

export function computeTco3Years(capex: number, opex: number): number {
  return capex + 3 * opex;
}

export function formatEsNumber(val: number, decimals = 1): string {
  return val.toLocaleString('es-CO', {
    minimumFractionDigits: Number.isInteger(val) ? 0 : decimals,
    maximumFractionDigits: decimals,
  });
}

export function evaluateKpiStatus(kpi: KpiIndicator): {
  status: 'En meta' | 'En progreso' | 'Alerta crítica';
  progressPct: number;
} {
  const isLower = kpi.direccion === 'lower_better';
  const targetM9 = kpi.metaMes9;
  const targetM18 = kpi.metaMes18;

  const metM9 =
    targetM9 !== null ? (isLower ? kpi.actual <= targetM9 : kpi.actual >= targetM9) : false;
  const metM18 =
    targetM18 !== null ? (isLower ? kpi.actual <= targetM18 : kpi.actual >= targetM18) : false;
  const inCritical = isLower ? kpi.actual > kpi.umbralCritico : kpi.actual < kpi.umbralCritico;

  let status: 'En meta' | 'En progreso' | 'Alerta crítica' = 'En progreso';
  if (metM18 || metM9) {
    status = 'En meta';
  } else if (inCritical) {
    status = 'Alerta crítica';
  }

  const finalTarget = targetM18 ?? targetM9 ?? kpi.umbralCritico;
  const denom = isLower ? kpi.base - finalTarget : finalTarget - kpi.base;
  let progressPct = 0;
  if (Math.abs(denom) > 0.0001) {
    const num = isLower ? kpi.base - kpi.actual : kpi.actual - kpi.base;
    progressPct = Math.max(0, Math.min(100, (num / denom) * 100));
  }

  return { status, progressPct };
}

export function generateSystemAlerts(state: AppState): SystemAlert[] {
  const alerts: SystemAlert[] = [];

  state.surveillance.forEach((item) => {
    if (item.nivelAlerta === 'Crítica') {
      alerts.push({
        id: `al-surv-${item.id}`,
        modulo: 'surveillance',
        moduloLabel: 'Vigilancia',
        nivel: 'Crítica',
        titulo: item.tema,
        detalle: item.hallazgo,
      });
    }
  });

  const abandonmentCount = state.inventory.filter((i) => i.ciclo === 'Abandono progresivo').length;
  if (abandonmentCount > 0) {
    alerts.push({
      id: 'al-inv-abandono',
      modulo: 'inventory',
      moduloLabel: 'Inventario',
      nivel: 'Alta',
      titulo: `${abandonmentCount} en abandono progresivo`,
      detalle: 'Requieren retiro gradual con contingencia.',
    });
  }

  const totalWeight = state.criteria.reduce((s, c) => s + c.peso, 0);
  if (totalWeight !== 100) {
    alerts.push({
      id: 'al-eval-weight',
      modulo: 'evaluation',
      moduloLabel: 'Evaluación',
      nivel: 'Alta',
      titulo: `Pesos suman ${totalWeight}%`,
      detalle: 'Ajustar criterios para sumar 100%.',
    });
  }

  state.kpis.forEach((kpi) => {
    const evalRes = evaluateKpiStatus(kpi);
    if (evalRes.status === 'Alerta crítica') {
      alerts.push({
        id: `al-kpi-${kpi.id}`,
        modulo: 'tracking',
        moduloLabel: 'Seguimiento',
        nivel: 'Crítica',
        titulo: `${kpi.nombre}: ${formatEsNumber(kpi.actual)} ${kpi.unidad}`,
        detalle: `Fuera de umbral (${formatEsNumber(kpi.umbralCritico)} ${kpi.unidad}).`,
      });
    }
  });

  return alerts;
}
