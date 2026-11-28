import type { Corpus, CorpusSummary } from '@/domain/entities/corpus.entity';
import type {
  CompareRequest,
  ComparisonResult,
  PackRequest,
  PackingResult,
} from '@/domain/entities/packing.entity';

/** 'example' = datos de ejemplo calculados en el front; 'real' = núcleo de Memo. */
export type DataSource = 'example' | 'real';

/**
 * Puerto único entre la interfaz y el motor de la Mochila.
 * Pendiente para el paso 5 (cuando el backend confirme el formato): fromText y crawl.
 */
export interface MochilaRepository {
  readonly dataSource: DataSource;
  listCorpora(): Promise<readonly CorpusSummary[]>;
  getCorpus(id: string): Promise<Corpus>;
  pack(request: PackRequest): Promise<PackingResult>;
  compare(request: CompareRequest): Promise<ComparisonResult>;
}
