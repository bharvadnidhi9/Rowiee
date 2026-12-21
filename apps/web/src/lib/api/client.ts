import createClient from "openapi-fetch";
import type { components, paths } from "./schema";

export type ChatBody = components["schemas"]["ChatIn"];

export class ApiError extends Error {
  status: number;
  code?: string;
  detail?: unknown;

  constructor(message: string, status: number, detail?: unknown, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
    this.code = code;
  }
}

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

export const api = createClient<paths>({
  baseUrl,
  credentials: "include",
});

export async function unwrap<T>(promise: Promise<{ data?: T; error?: unknown; response: Response }>): Promise<T> {
  const { data, error, response } = await promise;
  if (error || !response.ok) {
    const detail = error as Record<string, unknown> | undefined;
    const message =
      (typeof detail?.detail === "string" && detail.detail) ||
      (typeof (detail?.detail as Record<string, unknown> | undefined)?.message === "string" &&
        ((detail?.detail as Record<string, unknown>).message as string)) ||
      (typeof detail?.message === "string" && detail.message) ||
      `Request failed (${response.status})`;
    const code =
      typeof (detail?.detail as Record<string, unknown> | undefined)?.code === "string"
        ? (((detail?.detail as Record<string, unknown>).code as string) ?? undefined)
        : undefined;
    throw new ApiError(message, response.status, error, code);
  }
  return data as T;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong.";
}

export async function uploadSource(file: File, spaceId?: string | null) {
  const form = new FormData();
  form.append("file", file);
  if (spaceId) form.append("space_id", spaceId);
  return unwrap(api.POST("/api/sources/upload", { body: form as never }));
}

export type SSEEvent = { event: string; data: Record<string, unknown> };

export function parseSSE(buffer: string): { events: SSEEvent[]; rest: string } {
  const events: SSEEvent[] = [];
  let rest = buffer;
  let boundary = rest.indexOf("\n\n");
  while (boundary !== -1) {
    const frame = rest.slice(0, boundary);
    rest = rest.slice(boundary + 2);
    let event = "message";
    const dataLines: string[] = [];
    for (const line of frame.replace(/\r\n/g, "\n").split("\n")) {
      if (line.startsWith("event:")) event = line.slice(6).trim();
      else if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
    }
    const body = dataLines.join("\n");
    if (body) {
      try {
        events.push({ event, data: JSON.parse(body) as Record<string, unknown> });
      } catch {
        events.push({ event: "error", data: { code: "malformed_sse", message: "Malformed stream frame" } });
      }
    }
    boundary = rest.indexOf("\n\n");
  }
  return { events, rest };
}

async function throwResponseError(response: Response): Promise<never> {
  let detail: unknown = null;
  try {
    detail = await response.json();
  } catch {
    detail = null;
  }
  const record = detail as Record<string, unknown> | null;
  const inner = record?.detail;
  const innerRecord = inner && typeof inner === "object" ? (inner as Record<string, unknown>) : null;
  const innerMessage = innerRecord && typeof innerRecord.message === "string" ? innerRecord.message : undefined;
  const message =
    (typeof inner === "string" && inner) ||
    innerMessage ||
    `Request failed (${response.status})`;
  const code = innerRecord && typeof innerRecord.code === "string" ? innerRecord.code : undefined;
  throw new ApiError(message, response.status, detail, code);
}

export async function streamChat(
  body: ChatBody,
  onEvent: (event: SSEEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch("/api/chat", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok) await throwResponseError(response);
  if (!response.body) throw new ApiError("The stream did not start.", response.status);

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parsed = parseSSE(buffer);
    buffer = parsed.rest;
    for (const event of parsed.events) onEvent(event);
  }
  const tail = parseSSE(buffer + "\n\n");
  for (const event of tail.events) onEvent(event);
}
