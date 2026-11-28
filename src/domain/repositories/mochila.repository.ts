import type { Memory } from '@/domain/entities/memory.entity';
import type {
  AgentState,
  BackendComparison,
  ChatTurnResult,
} from '@/domain/entities/packing.entity';

/**
 * Puerto del Agente MOCHILA alineado a la API real de https://mochila.onrender.com.
 */
export interface MochilaRepository {
  getState(): Promise<AgentState>;
  chat(mensaje: string, presupuestoActual: number): Promise<ChatTurnResult>;
  compare(mensaje: string, presupuestoActual: number): Promise<BackendComparison>;
  togglePin(memoryId: string): Promise<Memory>;
  archive(memoryId: string): Promise<Memory>;
  restore(memoryId: string): Promise<Memory>;
  clearAll(): Promise<{ borrados: number }>;
}
