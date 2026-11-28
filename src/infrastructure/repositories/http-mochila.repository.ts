import type { HttpClient } from '@/core/contracts/http-client.contract';
import type { Memory } from '@/domain/entities/memory.entity';
import type {
  AgentState,
  BackendComparison,
  ChatTurnResult,
} from '@/domain/entities/packing.entity';
import type { MochilaRepository } from '@/domain/repositories/mochila.repository';
import {
  mapChatResponse,
  mapCompararResponse,
  mapEstadoResponse,
  mapRecuerdoToMemory,
  type ApiChatResponse,
  type ApiCompararResponse,
  type ApiEstadoResponse,
  type ApiRecuerdo,
} from '@/infrastructure/mappers/mochila-api.mapper';

export class HttpMochilaRepository implements MochilaRepository {
  constructor(private readonly httpClient: HttpClient) {}

  async getState(): Promise<AgentState> {
    const response = await this.httpClient.get<ApiEstadoResponse>('/api/estado');
    return mapEstadoResponse(response);
  }

  async chat(mensaje: string, presupuestoActual: number): Promise<ChatTurnResult> {
    const response = await this.httpClient.post<ApiChatResponse, { mensaje: string }>(
      '/api/chat',
      { mensaje },
    );
    return mapChatResponse(response, mensaje, presupuestoActual);
  }

  async compare(mensaje: string, presupuestoActual: number): Promise<BackendComparison> {
    const response = await this.httpClient.post<ApiCompararResponse, { mensaje: string }>(
      '/api/comparar',
      { mensaje },
    );
    return mapCompararResponse(response, mensaje, presupuestoActual);
  }

  async togglePin(memoryId: string): Promise<Memory> {
    const response = await this.httpClient.post<ApiRecuerdo>(`/api/memoria/${memoryId}/fijar`);
    return mapRecuerdoToMemory(response);
  }

  async archive(memoryId: string): Promise<Memory> {
    const response = await this.httpClient.post<ApiRecuerdo>(`/api/memoria/${memoryId}/olvidar`);
    return mapRecuerdoToMemory(response, { status: 'archived' });
  }

  async restore(memoryId: string): Promise<Memory> {
    const response = await this.httpClient.post<ApiRecuerdo>(`/api/memoria/${memoryId}/recuperar`);
    return mapRecuerdoToMemory(response, { status: response.fijado ? 'in' : 'out' });
  }

  async clearAll(): Promise<{ borrados: number }> {
    return this.httpClient.delete<{ borrados: number }>('/api/memoria');
  }
}
