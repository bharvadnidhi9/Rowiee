/** Typed HTTP client for the Rowiee backend. No credentials live here. */

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8000';

export interface HealthResponse {
  status: 'ok';
  service: string;
  version: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function getHealth(): Promise<HealthResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/health`);
  } catch {
    throw new ApiError('Backend is unreachable. Start it with uvicorn on port 8000.');
  }

  if (!response.ok) {
    throw new ApiError(`Backend returned HTTP ${response.status}`, response.status);
  }

  return (await response.json()) as HealthResponse;
}
