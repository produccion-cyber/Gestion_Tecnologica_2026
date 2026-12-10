import { jsPDF } from 'jspdf';
import { COMPANY_PROFILE } from '../data/initialData';
import { GLOSSARY } from '../components/Sigla';

export interface ManualStep {
  accion: string;
  comoHacerlo: string;
  quePasa: string;
}

export interface ManualModuleGuide {
  id: string;
  titulo: string;
  objetivo: string;
  reglasClave: string[];
  pasos: ManualStep[];
}

export const MANUAL_INTRO = {
  proposito:
    'Este manual explica exactamente qué hacer en cada pantalla de IAE Gestión Tecnológica, cómo se calculan sus resultados y cómo gestionar cambios, alertas y exportaciones sin depender de servidores externos.',
  flujoTrabajo: [
    '1. Inicio: revisas la decisión recomendada (MES integrado al ERP), los topes CAPEX/OPEX y las alertas activas.',
    '2. Inventario: mantienes al día los 11+ activos de planta y marcas cuáles tienen soporte físico verificado.',
    '3. Vigilancia: registras y priorizas señales del mercado, clientes o normas; las señales Críticas generan alertas en Inicio.',
    '4. Evaluación: simulas pesos y calificaciones en vivo para comprobar si cambia el ganador frente a IoT y Visión.',
    '5. Seguimiento: ingresas mediciones mensuales en los 8 indicadores y actualizas el avance de la ruta M1-M18.',
  ],
  reglasTransversales: [
    {
      titulo: 'Guardado automático (sin botón Guardar global)',
      detalle:
        'Cada alta, edición, cambio de peso o actualización de indicador se guarda al instante en el navegador (localStorage). Si recargas la página, tus datos siguen ahí.',
    },
    {
      titulo: 'Siglas interactivas (subrayado punteado)',
      detalle:
        'En computador pasa el cursor o usa Tab; en celular toca la sigla para ver su significado y toca afuera para cerrar.',
    },
    {
      titulo: 'Botones de ayuda (i)',
      detalle:
        'Cada pantalla tiene un botón (i) con dos frases rápidas ("Qué veo" y "Para qué sirve"). Ciérralo haciendo clic afuera o con la tecla Esc.',
    },
    {
      titulo: 'Borrado seguro con opción Deshacer',
      detalle:
        'Al confirmar la eliminación de un registro o al restaurar datos iniciales, aparece un aviso inferior durante 6 segundos con el botón "Deshacer" para revertir la operación.',
    },
  ],
};

export const MANUAL_MODULES: ManualModuleGuide[] = [
  {
    id: 'mod-inicio',
    titulo: '1. Pestaña Inicio (Tablero ejecutivo)',
    objetivo:
      'Verificar en cinco segundos la decisión tecnológica vigente, el cumplimiento presupuestal y los focos que requieren acción inmediata.',
    reglasClave: [
      'La decisión principal y el puntaje (4,00/5) se actualizan automáticamente si cambias la alternativa ganadora en Evaluación.',
      'Las 4 tarjetas inferiores muestran: Valor actual -> Meta propuesta (Mes 9 para Trazabilidad; Mes 18 para OEE, Desperdicio y Paradas).',
      'Las alertas activas agrupan señales Críticas de Vigilancia, activos en Abandono progresivo, pesos de Evaluación distintos a 100 % e indicadores fuera de umbral.',
    ],
    pasos: [
      {
        accion: 'Revisar topes financieros',
        comoHacerlo: 'Observa las barras de CAPEX (720 de 750 M) y OPEX (90 de 100 M).',
        quePasa: 'Confirmas que la solución seleccionada respeta los límites aprobados por gerencia.',
      },
      {
        accion: 'Ir a corregir una alerta',
        comoHacerlo: 'Haz clic sobre cualquier fila del bloque "Alertas activas".',
        quePasa: 'El aplicativo navega automáticamente a la pestaña donde debes gestionar esa alerta.',
      },
      {
        accion: 'Consultar detalle de un KPI',
        comoHacerlo: 'Haz clic sobre cualquiera de las 4 tarjetas (Trazabilidad, OEE, Desperdicio o Paradas).',
        quePasa: 'Abre la pestaña Seguimiento para actualizar su medición o editar sus metas.',
      },
      {
        accion: 'Probar otro escenario de decisión',
        comoHacerlo: 'Pulsa el botón azul "Ajustar evaluación MES".',
        quePasa: 'Te lleva directo a la matriz multicriterio en vivo.',
      },
    ],
  },
  {
    id: 'mod-inventario',
    titulo: '2. Pestaña Inventario (11+ activos tecnológicos)',
    objetivo:
      'Mantener clasificados los equipos y sistemas de planta por tipo, vigencia, importancia, ciclo y verificación física.',
    reglasClave: [
      'Semáforo de vigencia: Alta (verde), Media / Media-baja (amarillo), Baja (rojo), siempre con icono y texto.',
      'La antigüedad por sí sola no implica reemplazo; usa el indicador "Soporte: Por verificar" para programar revisión física antes de conectar el MES.',
      'Los activos marcados como "Abandono progresivo" generan una alerta automática en Inicio.',
    ],
    pasos: [
      {
        accion: 'Filtrar cuellos de botella',
        comoHacerlo: 'Combina los chips de Tipo (ej. Producción), los chips de Vigencia (ej. Baja) y el buscador.',
        quePasa: 'La tabla muestra solo los activos que cumplen todos los filtros activos.',
      },
      {
        accion: 'Agregar un activo nuevo',
        comoHacerlo: 'Pulsa "Agregar activo", llena Nombre, Tipo, Vigencia, Importancia, Ciclo y marca soporte si aplica en el panel lateral derecho; luego pulsa "Agregar".',
        quePasa: 'El activo queda guardado al instante al inicio de la tabla y actualiza los contadores.',
      },
      {
        accion: 'Actualizar soporte o ciclo de vida',
        comoHacerlo: 'Pulsa el icono de lápiz en la fila del activo, ajusta el campo (ej. marcar "Soporte técnico verificado" o cambiar Ciclo a "Avance") y pulsa "Guardar".',
        quePasa: 'Se actualizan los contadores superiores y las alertas del tablero.',
      },
      {
        accion: 'Eliminar y deshacer',
        comoHacerlo: 'Pulsa la papelera, confirma en la ventana y, si fue un error, pulsa "Deshacer" en el aviso inferior (6 s).',
        quePasa: 'El activo se borra o se restaura exactamente como estaba.',
      },
    ],
  },
  {
    id: 'mod-vigilancia',
    titulo: '3. Pestaña Vigilancia (8+ señales del entorno)',
    objetivo:
      'Registrar y monitorear hallazgos de benchmarking, clientes, normativa (Res. 803 de 2024) y tecnologías TRL.',
    reglasClave: [
      'Las tarjetas muestran información resumida (prioridad, TRL, título, categoría y frecuencia) para lectura rápida.',
      'Toda señal con prioridad "Crítica" aparece destacada automáticamente en el bloque de Alertas de Inicio.',
      'Frecuencia recomendada: Producción/TI y Comercial revisan mensualmente; Calidad y Gerencia trimestralmente.',
    ],
    pasos: [
      {
        accion: 'Leer el hallazgo completo',
        comoHacerlo: 'Haz clic sobre cualquier tarjeta de Vigilancia.',
        quePasa: 'Se abre el panel lateral derecho con Hallazgo, Implicación en IAE, Limitación, Responsable y Fuente.',
      },
      {
        accion: 'Filtrar por prioridad o tema',
        comoHacerlo: 'Usa los chips superiores (Crítica, Alta, Media, Informativa) y los chips de categoría.',
        quePasa: 'Aíslas las señales críticas o normativas para el comité mensual.',
      },
      {
        accion: 'Registrar una señal nueva',
        comoHacerlo: 'Pulsa "Registrar señal", define Tema, Prioridad, Categoría, TRL (1-9 o vacío si es norma/mercado), Hallazgo, Implicación y Fuente; pulsa "Registrar".',
        quePasa: 'La nueva tarjeta queda disponible y, si es Crítica, dispara alerta en Inicio.',
      },
      {
        accion: 'Editar o borrar una señal',
        comoHacerlo: 'Abre la tarjeta con clic y usa los botones "Editar" o "Eliminar" en la parte inferior del panel lateral.',
        quePasa: 'Actualiza el registro o lo elimina con opción de Deshacer.',
      },
    ],
  },
  {
    id: 'mod-evaluacion',
    titulo: '4. Pestaña Evaluación (Matriz en vivo IoT / Visión / MES)',
    objetivo:
      'Comparar alternativas tecnológicas bajo restricciones financieras y operativas, simulando cambios de pesos y puntajes en tiempo real.',
    reglasClave: [
      'Fórmula del puntaje: Suma(Peso del criterio x Calificación 1 a 5) / Suma total de pesos.',
      'Fórmula de TCO a 3 años: CAPEX + (3 x OPEX).',
      'Restricciones verificadas: CAPEX <= 750 M, OPEX <= 100 M/año, Plazo <= 9 meses y Parada máxima <= 24 h. Si se supera una, el estado pasa a "Excede tope".',
    ],
    pasos: [
      {
        accion: 'Interpretar gráficas y tabla',
        comoHacerlo: 'Pasa el cursor sobre las barras de "Puntaje ponderado" o revisa la tabla comparativa.',
        quePasa: 'Ves de inmediato IoT (3,75/5; TCO 545 M; 16 sem.), Visión (3,95/5; TCO 725 M; 20 sem.) y MES (4,00/5; TCO 990 M; 7 meses).',
      },
      {
        accion: 'Simular sensibilidad de pesos',
        comoHacerlo: 'En "Matriz de pesos (en vivo)", desliza las barras o escribe un porcentaje en cualquier criterio (ej. bajar Impacto de 25 % a 10 % y subir TCO de 15 % a 30 %).',
        quePasa: 'El puntaje y las barras se recalculan en vivo. Si la suma deja de ser 100 %, aparece una alerta roja con el botón "Restablecer pesos".',
      },
      {
        accion: 'Probar cambio de calificación (1-5)',
        comoHacerlo: 'Cambia el selector numérico de cualquier celda (ej. bajar Impacto del MES de 5 a 4).',
        quePasa: 'El puntaje del MES cae de 4,00 a 3,75 y queda por debajo de Visión (3,95).',
      },
      {
        accion: 'Actuar cuando cambia el ganador',
        comoHacerlo: 'Cuando otra alternativa supera a la seleccionada, aparece el aviso amarillo "Cambió el ganador". Pulsa "Fijar como ganadora" o "Restablecer pesos".',
        quePasa: 'Si la fijas, Inicio mostrará la nueva alternativa seleccionada y su nuevo uso de CAPEX/OPEX.',
      },
      {
        accion: 'Gestionar alternativas o criterios',
        comoHacerlo: 'Usa "Nueva alternativa", "+ Criterio" o los iconos de editar/eliminar en las tablas.',
        quePasa: 'Puedes ampliar la matriz con nuevos proveedores o criterios en el panel lateral.',
      },
    ],
  },
  {
    id: 'mod-seguimiento',
    titulo: '5. Pestaña Seguimiento (8 indicadores y ruta M1-M18)',
    objetivo:
      'Registrar el avance mensual de los 8 indicadores frente a las metas propuestas y controlar los 9 hitos de implementación.',
    reglasClave: [
      'En Trazabilidad, Desperdicio, Paradas y Reclamos por 100 órdenes, menor valor es mejor.',
      'En OEE, Cobertura OEE, Paradas codificadas y OTIF, mayor valor es mejor.',
      'Las metas al Mes 9 y Mes 18 son propuestas (no resultados observados). Reclamos por 100 órdenes inicia con metas "por definir".',
    ],
    pasos: [
      {
        accion: 'Registrar una medición mensual',
        comoHacerlo: 'Haz clic en la casilla numérica "Actual" dentro de la tarjeta del indicador y escribe el nuevo dato (ej. cambiar Trazabilidad de 155 a 28).',
        quePasa: 'La barra de avance se llena al 100 %, el semáforo pasa a verde "En meta" y desaparece su alerta en Inicio.',
      },
      {
        accion: 'Enfocarse en indicadores críticos',
        comoHacerlo: 'Usa los chips superiores ("Alerta crítica", "En progreso", "En meta").',
        quePasa: 'Filtras rápidamente qué procesos requieren intervención prioritaria.',
      },
      {
        accion: 'Editar metas o crear un indicador',
        comoHacerlo: 'Pulsa el lápiz en una tarjeta o "Nuevo indicador". Si dejas vacío Mes 9 o Mes 18, se guardará como "por definir".',
        quePasa: 'Actualiza los umbrales sin perder la línea base histórica.',
      },
      {
        accion: 'Actualizar hitos de la ruta M1-M18',
        comoHacerlo: 'Haz clic directamente sobre cualquiera de los 9 bloques de la línea de tiempo inferior (ej. "M1-M2 Requisitos").',
        quePasa: 'Cada clic rota el estado del hito: Pendiente -> En curso -> Completado, actualizando el contador total.',
      },
    ],
  },
];

export const MANUAL_EXPORTS_AND_FAQ = {
  exportaciones: [
    {
      opcion: 'Imprimir / PDF',
      uso: 'Genera la vista ejecutiva limpia de la pestaña activa en formato horizontal lista para guardar como PDF o imprimir en comité.',
    },
    {
      opcion: 'Manual de usuario (PDF)',
      uso: 'Descarga este instructivo operativo completo en formato PDF.',
    },
    {
      opcion: 'Excel (.xls)',
      uso: 'Descarga un libro de cálculo con 4 pestañas separadas (Inventario, Vigilancia, Evaluación y Seguimiento) con todos tus datos actuales.',
    },
    {
      opcion: 'Tabla CSV',
      uso: 'Descarga únicamente la tabla del módulo que estás consultando en formato UTF-8 compatible con Excel en español.',
    },
    {
      opcion: 'Respaldo JSON / Importar JSON',
      uso: 'Guarda una copia completa de tu base local en un archivo .json para respaldarla o cargarla en otro computador sin perder ediciones.',
    },
    {
      opcion: 'Botón Restaurar',
      uso: 'Restablece todos los módulos a las cifras iniciales del caso IAE (incluye confirmación y opción Deshacer).',
    },
  ],
  faq: [
    {
      pregunta: '¿Por qué no hay botón de iniciar sesión ni de guardar?',
      respuesta:
        'El aplicativo trabaja 100 % en local (localStorage): guarda cada cambio automáticamente al instante y no requiere cuenta ni servidor.',
    },
    {
      pregunta: '¿Cómo llevo mis avances a otro computador o los comparto con mi equipo?',
      respuesta:
        'Usa Exportar -> Respaldo JSON para descargar el archivo; en el otro equipo abre Exportar -> Importar JSON y selecciona ese archivo.',
    },
    {
      pregunta: 'Moví los pesos en Evaluación y ya no suman 100 %',
      respuesta:
        'Haz clic en el botón "Restablecer pesos" en la barra de alerta roja o encima de la matriz para volver al 25/15/10/15/15/10/10 %.',
    },
    {
      pregunta: '¿Cómo vuelvo a ver el recorrido inicial de 3 pasos?',
      respuesta:
        'Haz clic en "Recorrido rápido (3 pasos)" en la parte inferior de la barra lateral izquierda.',
    },
  ],
};

export function buildManualPdfDocument(): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const maxWidth = pageWidth - margin * 2;
  let y = 16;

  const addFooter = (pageNum: number, total: number) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Manual Operativo - IAE Gestión Tecnológica | ${COMPANY_PROFILE.institucion}`,
      margin,
      pageHeight - 10
    );
    doc.text(`Página ${pageNum} de ${total}`, pageWidth - margin, pageHeight - 10, {
      align: 'right',
    });
  };

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 18) {
      doc.addPage();
      y = 16;
    }
  };

  const writeSectionHeader = (title: string) => {
    ensureSpace(14);
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, maxWidth, 7.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 76, 129);
    doc.text(title, margin + 3, y + 5.2);
    y += 10.5;
  };

  // Cover Header Banner
  doc.setFillColor(15, 76, 129);
  doc.rect(margin, y, maxWidth, 25, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15.5);
  doc.text('Manual de Operación: IAE Gestión Tecnológica', margin + 5, y + 10);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    `Guía paso a paso de uso, cálculos y respaldos | ${COMPANY_PROFILE.nombre}`,
    margin + 5,
    y + 18
  );
  y += 29;

  // Metadata line
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(71, 85, 105);
  const metaText = `${COMPANY_PROFILE.institucion} (${COMPANY_PROFILE.programa}) | Integrantes: ${COMPANY_PROFILE.autores} | Docente: ${COMPANY_PROFILE.docente} | ${COMPANY_PROFILE.fecha}`;
  const metaLines = doc.splitTextToSize(metaText, maxWidth);
  doc.text(metaLines, margin, y);
  y += metaLines.length * 4 + 4;

  // Purpose & General Flow
  writeSectionHeader('0. Cómo funciona el aplicativo (Flujo y reglas generales)');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const propLines = doc.splitTextToSize(MANUAL_INTRO.proposito, maxWidth);
  doc.text(propLines, margin, y);
  y += propLines.length * 4.2 + 3;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text('Flujo recomendado entre módulos:', margin, y);
  y += 4.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(51, 65, 85);
  MANUAL_INTRO.flujoTrabajo.forEach((line) => {
    const wrapped = doc.splitTextToSize(line, maxWidth - 3);
    ensureSpace(wrapped.length * 4 + 2);
    doc.text(wrapped, margin + 2, y);
    y += wrapped.length * 4 + 1.5;
  });
  y += 2;

  MANUAL_INTRO.reglasTransversales.forEach((regla) => {
    const detLines = doc.splitTextToSize(regla.detalle, maxWidth - 4);
    ensureSpace(detLines.length * 4 + 6);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 76, 129);
    doc.text(`- ${regla.titulo}`, margin + 1, y);
    y += 4.2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.7);
    doc.setTextColor(51, 65, 85);
    doc.text(detLines, margin + 4, y);
    y += detLines.length * 4 + 2;
  });
  y += 2;

  // 5 Modules Step-by-Step Guides
  MANUAL_MODULES.forEach((mod) => {
    writeSectionHeader(mod.titulo);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(15, 23, 42);
    const objLines = doc.splitTextToSize(`Objetivo: ${mod.objetivo}`, maxWidth);
    ensureSpace(objLines.length * 4 + 4);
    doc.text(objLines, margin, y);
    y += objLines.length * 4 + 2.5;

    // Rules
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    doc.setTextColor(71, 85, 105);
    doc.text('Cómo calcula e interpreta los datos:', margin, y);
    y += 4;
    doc.setFont('helvetica', 'normal');
    mod.reglasClave.forEach((r) => {
      const rLines = doc.splitTextToSize(`* ${r}`, maxWidth - 3);
      ensureSpace(rLines.length * 3.9 + 1.5);
      doc.text(rLines, margin + 2, y);
      y += rLines.length * 3.9 + 1.2;
    });
    y += 2;

    // Step-by-step action table
    const col1 = 44;
    const col2 = 72;
    const col3 = maxWidth - col1 - col2;

    ensureSpace(10);
    doc.setFillColor(15, 23, 42);
    doc.rect(margin, y, maxWidth, 6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text('Qué quieres hacer', margin + 2, y + 4.2);
    doc.text('Pasos en pantalla', margin + col1 + 2, y + 4.2);
    doc.text('Qué hace el sistema', margin + col1 + col2 + 2, y + 4.2);
    y += 6;

    mod.pasos.forEach((step, idx) => {
      const l1 = doc.splitTextToSize(step.accion, col1 - 3);
      const l2 = doc.splitTextToSize(step.comoHacerlo, col2 - 3);
      const l3 = doc.splitTextToSize(step.quePasa, col3 - 3);
      const linesCount = Math.max(l1.length, l2.length, l3.length);
      const rowH = Math.max(7, linesCount * 3.8 + 2.5);

      ensureSpace(rowH + 2);
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, maxWidth, rowH, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + rowH, pageWidth - margin, y + rowH);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(15, 76, 129);
      doc.text(l1, margin + 1.5, y + 4);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 41, 59);
      doc.text(l2, margin + col1 + 1.5, y + 4);

      doc.setTextColor(71, 85, 105);
      doc.text(l3, margin + col1 + col2 + 1.5, y + 4);

      y += rowH;
    });

    y += 5;
  });

  // Section 6: Exportaciones y Respaldos
  writeSectionHeader('6. Exportaciones, respaldos y restauración');
  MANUAL_EXPORTS_AND_FAQ.exportaciones.forEach((ex) => {
    const lines = doc.splitTextToSize(ex.uso, maxWidth - 4);
    ensureSpace(lines.length * 4 + 6);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(15, 76, 129);
    doc.text(`- ${ex.opcion}`, margin + 1, y);
    y += 4;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    doc.setTextColor(51, 65, 85);
    doc.text(lines, margin + 4, y);
    y += lines.length * 4 + 1.8;
  });
  y += 3;

  // Section 7: FAQ
  writeSectionHeader('7. Preguntas frecuentes de operación');
  MANUAL_EXPORTS_AND_FAQ.faq.forEach((f) => {
    const aLines = doc.splitTextToSize(f.respuesta, maxWidth - 4);
    ensureSpace(aLines.length * 4 + 7);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(15, 23, 42);
    doc.text(f.pregunta, margin + 1, y);
    y += 4;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    doc.setTextColor(51, 65, 85);
    doc.text(aLines, margin + 3, y);
    y += aLines.length * 4 + 2.2;
  });
  y += 3;

  // Section 8: Glossary
  writeSectionHeader('8. Glosario central de siglas');
  const entries = Object.entries(GLOSSARY);
  const gCol1 = 30;
  const gCol2 = maxWidth - gCol1;

  entries.forEach(([sigla, meaning], idx) => {
    const mLines = doc.splitTextToSize(meaning, gCol2 - 4);
    const rowH = Math.max(5.5, mLines.length * 3.8 + 1.8);
    ensureSpace(rowH + 2);
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, maxWidth, rowH, 'F');
    }
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y + rowH, pageWidth - margin, y + rowH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    doc.setTextColor(15, 76, 129);
    doc.text(sigla, margin + 2, y + 3.9);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(mLines, margin + gCol1 + 2, y + 3.9);
    y += rowH;
  });

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i += 1) {
    doc.setPage(i);
    addFooter(i, totalPages);
  }

  return doc;
}

export function downloadUserManualPdf() {
  const doc = buildManualPdfDocument();
  doc.save(`Manual_Operacion_IAE_Gestion_Tecnologica_${new Date().toISOString().slice(0, 10)}.pdf`);
}
