import { useState } from "react";
import { readableOn, readingProblem, type QrOptions } from "../lib/qr";
import type { Rendered } from "./useQr";

type Props = { options: QrOptions; rendered: Rendered | null; error: string | null; loading: boolean; onRetry: () => void };

/** El QR sobre su propio color de fondo: el panel entero es una muestra del resultado. */
export function Stage({ options, rendered, error, loading, onRetry }: Props) {
  const [size, setSize] = useState<number | null>(null);
  const shown = rendered?.options ?? options;
  const background = shown.format === "svg" ? "#ffffff" : shown.backColor;
  const ink = readableOn(background);
  const isExample = !options.data.trim();
  const problem = readingProblem(options);
  const ready = rendered && !loading && !error && !isExample;

  let message = problem ?? "Buen contraste y margen suficiente.";
  if (isExample) message = "Este es un ejemplo. Escribe tu texto o enlace para crear el tuyo.";
  if (error) message = error;

  return (
    <section aria-label="Vista previa" className="stage" style={{ backgroundColor: background, color: ink }}>
      <p className="hidden text-lg font-bold lg:block">QR Creator</p>

      <div className="grid min-h-0 flex-1 place-items-center [container-type:size]">
        <div className="qr-frame" aria-busy={loading}>
          {rendered ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={rendered.url}
              alt={`Código QR de: ${shown.data.trim() || "ejemplo"}`}
              onLoad={(e) => setSize(e.currentTarget.naturalWidth)}
              className={`h-full w-full object-contain transition-opacity ${loading ? "opacity-60" : ""}`}
            />
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 lg:items-end">
        <div className="min-w-0">
          <p role="status" className="max-w-[42ch] text-sm leading-snug lg:text-base">
            {message}
          </p>
          {error ? (
            <button type="button" onClick={onRetry} className="mt-1 min-h-6 font-bold underline underline-offset-4">
              Reintentar
            </button>
          ) : null}
        </div>
        <div className="shrink-0 text-right">
          <a
            href={ready ? rendered.url : undefined}
            download={`qr.${shown.format}`}
            role="link"
            aria-disabled={!ready}
            className="inline-flex min-h-11 items-center rounded-md px-5 font-bold aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
            style={{ backgroundColor: ink, color: readableOn(ink) }}
          >
            Descargar {shown.format.toUpperCase()}
          </a>
          <p className="mt-1.5 hidden text-sm tabular-nums lg:block">
            {shown.format === "svg" ? "Vectorial, se amplía sin perder calidad" : size ? `${size} × ${size} px` : "\u00a0"}
          </p>
        </div>
      </div>
    </section>
  );
}
