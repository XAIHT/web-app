// Tlamatini-RC — Angela López Mendoza · XAIHT
// Read a value that came from another computer without trusting its shape.
export type JsonObject = Record<string, unknown>;
export function object(value: unknown): JsonObject {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as JsonObject : {};
}
export function text(value: unknown): string { return typeof value === 'string' ? value : ''; }
