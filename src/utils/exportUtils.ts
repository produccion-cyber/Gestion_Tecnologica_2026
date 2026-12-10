import { AppState, ModuleId } from '../types/iae';
import { computeTco3Years, computeWeightedScore, evaluateKpiStatus } from './calculations';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeCsvCell(val: string | number | boolean | null | undefined): string {
  const str = val === null || val === undefined ? '' : String(val);
  if (/[",;\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeXml(val: string | number | boolean | null | undefined): string {
  const str = val === null || val === undefined ? '' : String(val);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function exportStateAsJson(state: AppState) {
  const payload = JSON.stringify(
    {
      ...state,
      exportedAt: new Date().toISOString(),
    },
    null,
    2
  );
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
  triggerDownload(
    blob,
    `IAE_Gestion_Tecnologica_Respaldo_${new Date().toISOString().slice(0, 10)}.json`
  );
}

export function validateImportedState(raw: unknown): AppState | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<AppState>;
  if (
    !Array.isArray(candidate.inventory) ||
    !Array.isArray(candidate.surveillance) ||
    !Array.isArray(candidate.criteria) ||
    !Array.isArray(candidate.alternatives) ||
    !Array.isArray(candidate.kpis)
  ) {
    return null;
  }
  return {
    version: candidate.version || '2.0.0',
    lastModified: new Date().toISOString().slice(0, 10),
    inventory: candidate.inventory,
    surveillance: candidate.surveillance,
    criteria: candidate.criteria,
    alternatives: candidate.alternatives,
    constraints: candidate.constraints || {
      maxCapex: 750,
      maxOpex: 100,
      maxPlazoMeses: 9,
      maxParadaHoras: 24,
    },
    kpis: candidate.kpis,
    capexBreakdown: Array.isArray(candidate.capexBreakdown) ? candidate.capexBreakdown : [],
    roadmap: Array.isArray(candidate.roadmap) ? candidate.roadmap : [],
  };
}

interface ExportSheet {
  name: string;
  headers: string[];
  rows: (string | number)[][];
}

function buildModuleSheets(state: AppState, activeModule: ModuleId): ExportSheet[] {
  const invSheet: ExportSheet = {
    name: 'Inventario',
    headers: ['Tecnología', 'Año', 'Tipo', 'Vigencia', 'Importancia', 'Ciclo', 'Soporte', 'Observación'],
    rows: state.inventory.map((i) => [
      i.nombre,
      i.anio ?? 'N/A',
      i.tipo,
      i.vigencia,
      i.importancia,
      i.ciclo,
      i.soporteVerificado ? 'Verificado' : 'Pendiente',
      i.observacion,
    ]),
  };

  const survSheet: ExportSheet = {
    name: 'Vigilancia',
    headers: ['Tema', 'Categoría', 'TRL', 'Prioridad', 'Frecuencia', 'Responsable', 'Hallazgo', 'Implicación', 'Limitación', 'Fuente'],
    rows: state.surveillance.map((s) => [
      s.tema,
      s.categoria,
      s.trl ?? 'N/A',
      s.nivelAlerta,
      s.frecuencia,
      s.responsable,
      s.hallazgo,
      s.implicacion,
      s.limitacion,
      s.fuente,
    ]),
  };

  const evalSheet: ExportSheet = {
    name: 'Evaluación',
    headers: [
      'Código',
      'Alternativa',
      'CAPEX (M COP)',
      'OPEX (M/año)',
      'TCO 3 años (M)',
      'Plazo',
      'Parada Máx (h)',
      ...state.criteria.map((c) => `${c.nombre} (${c.peso}%)`),
      'Puntaje Ponderado',
      'Seleccionada',
    ],
    rows: state.alternatives.map((a) => [
      a.codigo,
      a.nombre,
      a.capex,
      a.opex,
      computeTco3Years(a.capex, a.opex),
      a.plazoEtiqueta,
      a.paradaMaxHoras,
      ...state.criteria.map((c) => a.scores[c.id] ?? 0),
      Number(computeWeightedScore(a, state.criteria).toFixed(2)),
      a.seleccionada ? 'Sí' : 'No',
    ]),
  };

  const kpiSheet: ExportSheet = {
    name: 'Seguimiento',
    headers: ['Indicador', 'Unidad', 'Base', 'Actual', 'Meta Mes 9 (Prop.)', 'Meta Mes 18 (Prop.)', 'Estado', 'Avance (%)', 'Responsable'],
    rows: state.kpis.map((k) => {
      const ev = evaluateKpiStatus(k);
      return [
        k.nombre,
        k.unidad,
        k.base,
        k.actual,
        k.metaMes9 ?? 'Por definir',
        k.metaMes18 ?? 'Por definir',
        ev.status,
        Number(ev.progressPct.toFixed(1)),
        k.responsable,
      ];
    }),
  };

  if (activeModule === 'inventory') return [invSheet];
  if (activeModule === 'surveillance') return [survSheet];
  if (activeModule === 'evaluation') return [evalSheet];
  if (activeModule === 'tracking') return [kpiSheet];
  return [invSheet, survSheet, evalSheet, kpiSheet];
}

export function exportModuleAsCsv(state: AppState, activeModule: ModuleId) {
  const sheets = buildModuleSheets(state, activeModule);
  const lines: string[] = [];

  sheets.forEach((sheet, idx) => {
    if (sheets.length > 1) {
      if (idx > 0) lines.push('');
      lines.push(`### ${sheet.name.toUpperCase()} ###`);
    }
    lines.push(sheet.headers.map(escapeCsvCell).join(';'));
    sheet.rows.forEach((r) => {
      lines.push(r.map(escapeCsvCell).join(';'));
    });
  });

  const bom = '\uFEFF';
  const blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const suffix = activeModule === 'overview' ? 'Consolidado' : sheets[0].name;
  triggerDownload(blob, `IAE_${suffix}_${new Date().toISOString().slice(0, 10)}.csv`);
}

export function exportWorkbookAsXls(state: AppState) {
  const allSheets = buildModuleSheets(state, 'overview');

  const worksheetsXml = allSheets
    .map((sheet) => {
      const headerCells = sheet.headers
        .map(
          (h) =>
            `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`
        )
        .join('');

      const dataRows = sheet.rows
        .map((row) => {
          const cells = row
            .map((cell) => {
              const isNum = typeof cell === 'number' && Number.isFinite(cell);
              return `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${escapeXml(cell)}</Data></Cell>`;
            })
            .join('');
          return `<Row>${cells}</Row>`;
        })
        .join('');

      return `
  <Worksheet ss:Name="${escapeXml(sheet.name.slice(0, 31))}">
    <Table>
      <Row>${headerCells}</Row>
      ${dataRows}
    </Table>
  </Worksheet>`;
    })
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal">
      <Font ss:FontName="Calibri" ss:Size="10"/>
    </Style>
    <Style ss:ID="Header">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#0F172A" ss:Pattern="Solid"/>
    </Style>
  </Styles>
  ${worksheetsXml}
</Workbook>`;

  const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8' });
  triggerDownload(blob, `IAE_Gestion_Tecnologica_${new Date().toISOString().slice(0, 10)}.xls`);
}

export function triggerPdfPrint() {
  window.print();
}
