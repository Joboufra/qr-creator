import { useCallback, useEffect, useState } from "react";
import { toPayload, type QrOptions } from "../lib/qr";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";
const API_KEY = process.env.NEXT_PUBLIC_API_KEY;
const DEBOUNCE_MS = 400;

/** Imagen ya generada junto con las opciones que la produjeron. */
export type Rendered = { url: string; options: QrOptions };

async function requestQr(payload: string, signal: AbortSignal): Promise<Blob> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (API_KEY) headers["X-API-Key"] = API_KEY;

  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/qr`, { method: "POST", headers, cache: "no-store", body: payload, signal });
  } catch (err) {
    if (signal.aborted) throw err;
    throw new Error("No hay conexión con el generador. Comprueba tu red y reinténtalo.");
  }
  if (res.ok) return res.blob();
  if (res.status === 429) throw new Error("Has hecho muchos cambios seguidos. Espera un minuto y reinténtalo.");
  const body = await res.json().catch(() => null);
  throw new Error(typeof body?.detail === "string" ? body.detail : `El generador ha devuelto un error (${res.status}).`);
}

export function useQr(options: QrOptions) {
  const [rendered, setRendered] = useState<Rendered | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const payload = JSON.stringify(toPayload(options));

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const blob = await requestQr(payload, controller.signal);
        if (controller.signal.aborted) return;
        setRendered({ url: URL.createObjectURL(blob), options });
        setError(null);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : String(err));
      }
      setLoading(false);
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // `payload` resume todas las opciones que cambian la imagen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payload, attempt]);

  useEffect(() => {
    if (rendered) return () => URL.revokeObjectURL(rendered.url);
  }, [rendered]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { rendered, error, loading, retry };
}
