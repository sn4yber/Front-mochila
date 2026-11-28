/**
 * DATOS DE EJEMPLO: bases del hackathon DevFest Cartagena 2026 partidas en 12 recuerdos.
 * Los tokens son estimados. La importancia sustituye al TextRank del núcleo, que aún no existe.
 */

export interface SeedMemory {
  readonly id: string;
  readonly text: string;
  readonly tokens: number;
  readonly importance: number;
  readonly pinned?: boolean;
  readonly archived?: boolean;
  /** Id del recuerdo que repite. */
  readonly duplicateOf?: string;
  readonly source: string;
  readonly timestamp: string;
}

export interface SeedQuestion {
  readonly id: string;
  readonly text: string;
  readonly expected: readonly string[];
}

export interface SeedCorpus {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly memories: readonly SeedMemory[];
  readonly questions: readonly SeedQuestion[];
}

const SOURCE = 'Bases del hackathon';

export const HACKATHON_CORPUS: SeedCorpus = {
  id: 'hackathon',
  name: 'Bases del hackathon',
  description: 'El reglamento de DevFest Cartagena 2026 partido en 12 recuerdos.',
  memories: [
    { id: 'm1', text: 'El reto oficial es Build a better memory for AI agents.', tokens: 14, importance: 0.55, source: SOURCE, timestamp: '2026-11-27T08:00:00-05:00' },
    { id: 'm2', text: 'La entrega en ByteArena cierra a las 2:50 p. m.', tokens: 13, importance: 0.9, pinned: true, source: SOURCE, timestamp: '2026-11-27T08:01:00-05:00' },
    { id: 'm3', text: 'Cierre de entregas: 2:50 p. m. en ByteArena.', tokens: 12, importance: 0.3, duplicateOf: 'm2', source: 'Correo de la organización', timestamp: '2026-11-27T10:15:00-05:00' },
    { id: 'm4', text: 'Cada equipo tiene 4 minutos: 1 de problema, 1 de demo, 1 de resultados y 1 de transición.', tokens: 24, importance: 0.6, source: SOURCE, timestamp: '2026-11-27T08:02:00-05:00' },
    { id: 'm5', text: 'Evaluación sobre 100 puntos: innovación 40, funcionalidad y validación 40, calidad técnica y presentación 20.', tokens: 26, importance: 0.8, source: SOURCE, timestamp: '2026-11-27T08:03:00-05:00' },
    { id: 'm6', text: 'Los jurados son David, Maicol y Daniel; la nota final es el promedio de los tres.', tokens: 22, importance: 0.75, source: SOURCE, timestamp: '2026-11-27T08:04:00-05:00' },
    { id: 'm7', text: 'El almuerzo es de 12:30 a 1:00 p. m.', tokens: 12, importance: 0.1, archived: true, source: 'Agenda del día', timestamp: '2026-11-27T08:05:00-05:00' },
    { id: 'm8', text: 'Lovable da créditos opcionales y no otorga puntos adicionales.', tokens: 14, importance: 0.25, source: SOURCE, timestamp: '2026-11-27T08:06:00-05:00' },
    { id: 'm9', text: 'Juan es Hackathon Lead y no participa como jurado.', tokens: 13, importance: 0.7, source: SOURCE, timestamp: '2026-11-27T08:07:00-05:00' },
    { id: 'm10', text: 'Los jueces pueden meter datos propios; lo que no se pueda verificar no cuenta como evidencia.', tokens: 22, importance: 0.65, source: SOURCE, timestamp: '2026-11-27T08:08:00-05:00' },
    { id: 'm11', text: 'Un producto que no funciona o no puede demostrarse no puede ganar.', tokens: 16, importance: 0.85, pinned: true, source: SOURCE, timestamp: '2026-11-27T08:09:00-05:00' },
    { id: 'm12', text: 'Sede: Universidad del Sinú, Santillana, piso 2.', tokens: 14, importance: 0.12, archived: true, source: 'Agenda del día', timestamp: '2026-11-27T08:10:00-05:00' },
  ],
  questions: [
    { id: 'q1', text: '¿A qué hora cierra la entrega?', expected: ['m2'] },
    { id: 'q2', text: '¿Cómo se calcula la nota final?', expected: ['m5', 'm6'] },
    { id: 'q3', text: '¿Quién coordina la hackathon pero no califica?', expected: ['m9'] },
    { id: 'q4', text: '¿Puedo ganar con una demo que falla?', expected: ['m11'] },
  ],
};
