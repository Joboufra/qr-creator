"use client";

import { useState } from "react";
import { ColorField } from "./components/ColorField";
import { ShapePicker } from "./components/ShapePicker";
import { Stage } from "./components/Stage";
import { useQr } from "./components/useQr";
import { MAX_BORDER, MAX_BOX_SIZE, MAX_DATA, defaultOptions, levels, palettes, type QrOptions } from "./lib/qr";

const links = [
  { href: "https://www.joboufra.es", label: "Portfolio" },
  { href: "https://github.com/joboufra", label: "GitHub" },
  { href: "https://www.linkedin.com/in/jboullosa/", label: "LinkedIn" },
];

type SegmentedProps<T extends string> = {
  legend: string;
  name: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  hint: string;
};

function Segmented<T extends string>({ legend, name, options, value, onChange, hint }: SegmentedProps<T>) {
  return (
    <fieldset aria-describedby={`${name}-hint`}>
      <legend className="field-label">{legend}</legend>
      <div className="mt-2 grid auto-cols-fr grid-flow-col gap-1.5">
        {options.map((option) => (
          <label key={option.value} className="choice min-h-11 px-2">
            <input
              type="radio"
              className="sr-only"
              name={name}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
      <p id={`${name}-hint`} className="mt-2 text-sm text-muted">
        {hint}
      </p>
    </fieldset>
  );
}

type SliderProps = { id: string; label: string; min: number; max: number; value: number; onChange: (n: number) => void };

function Slider({ id, label, min, max, value, onChange }: SliderProps) {
  return (
    <div>
      <div className="flex justify-between">
        <label htmlFor={id} className="field-label">
          {label}
        </label>
        <output htmlFor={id} className="tabular-nums">
          {value}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 h-8 w-full cursor-pointer accent-ink"
      />
    </div>
  );
}

export default function Page() {
  const [options, setOptions] = useState<QrOptions>(defaultOptions);
  const { rendered, error, loading, retry } = useQr(options);
  const set = (patch: Partial<QrOptions>) => setOptions((current) => ({ ...current, ...patch }));
  const isPng = options.format === "png";

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(26rem,32rem)]">
      <h1 className="sr-only">QR Creator: crea y descarga códigos QR</h1>
      <Stage options={options} rendered={rendered} error={error} loading={loading} onRetry={retry} />

      <main className="space-y-10 bg-white px-5 py-8 sm:px-10 lg:py-12">
        <div>
          <label htmlFor="data" className="block text-2xl font-bold tracking-tight sm:text-3xl">
            ¿Qué texto quieres en tu QR?
          </label>
          <textarea
            id="data"
            rows={3}
            maxLength={MAX_DATA}
            value={options.data}
            onChange={(e) => set({ data: e.target.value })}
            placeholder="Pega un enlace o escribe un texto"
            className="mt-4 block w-full resize-y rounded-md border border-control px-4 py-3 text-lg placeholder:text-muted"
          />
        </div>

        <Segmented
          legend="Formato"
          name="format"
          options={[
            { value: "png", label: "PNG" },
            { value: "svg", label: "SVG" },
          ]}
          value={options.format}
          onChange={(format) => set({ format })}
          hint={
            isPng
              ? "Imagen con las formas y colores que elijas."
              : "Vectorial, siempre en negro y con módulos cuadrados. Elige PNG para cambiar formas y colores."
          }
        />

        {isPng ? (
          <>
            <section aria-labelledby="formas" className="space-y-6">
              <h2 id="formas" className="section-title">
                Forma
              </h2>
              <ShapePicker
                legend="Cuerpo"
                name="body"
                kind="body"
                value={options.bodyShape}
                onChange={(bodyShape) => set({ bodyShape })}
              />
              <ShapePicker
                legend="Esquinas"
                name="eye"
                kind="eye"
                value={options.eyeShape}
                onChange={(eyeShape) => set({ eyeShape })}
              />
            </section>

            <section aria-labelledby="colores" className="space-y-6">
              <h2 id="colores" className="section-title">
                Color
              </h2>
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6" role="group" aria-label="Combinaciones de color">
                {palettes.map(({ name, ...colors }) => {
                  const active =
                    !options.gradient &&
                    options.bodyColor === colors.bodyColor &&
                    options.eyeColor === colors.eyeColor &&
                    options.backColor === colors.backColor;
                  return (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={active}
                      onClick={() => set({ ...colors, gradient: false })}
                      className="group text-sm"
                    >
                      <span className="palette" style={{ backgroundColor: colors.backColor }}>
                        <span className="h-4 w-4" style={{ backgroundColor: colors.eyeColor }} />
                        <span className="h-4 w-4" style={{ backgroundColor: colors.bodyColor }} />
                      </span>
                      <span className="mt-1 block group-aria-pressed:font-bold">{name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
                <ColorField label="Fondo" value={options.backColor} onChange={(backColor) => set({ backColor })} />
                <ColorField label="Esquinas" value={options.eyeColor} onChange={(eyeColor) => set({ eyeColor })} />
                <ColorField
                  label={options.gradient ? "Cuerpo, arriba" : "Cuerpo"}
                  value={options.bodyColor}
                  onChange={(bodyColor) => set({ bodyColor })}
                />
                {options.gradient ? (
                  <ColorField
                    label="Cuerpo, abajo"
                    value={options.bodyColorTo}
                    onChange={(bodyColorTo) => set({ bodyColorTo })}
                  />
                ) : null}
              </div>
              <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={options.gradient}
                  onChange={(e) => set({ gradient: e.target.checked })}
                  className="h-5 w-5 accent-ink"
                />
                Degradado en el cuerpo
              </label>
            </section>
          </>
        ) : null}

        <section aria-labelledby="impresion" className="space-y-6">
          <h2 id="impresion" className="section-title">
            Tamaño y resistencia
          </h2>
          <Segmented
            legend="Resistencia a daños"
            name="level"
            options={levels}
            value={options.level}
            onChange={(level) => set({ level })}
            hint="Más resistencia permite leerlo aunque esté rozado o manchado, pero el dibujo es más denso."
          />
          <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            <Slider
              id="boxSize"
              label={isPng ? "Píxeles por módulo" : "Tamaño del módulo"}
              min={1}
              max={MAX_BOX_SIZE}
              value={options.boxSize}
              onChange={(boxSize) => set({ boxSize })}
            />
            <Slider
              id="border"
              label="Margen, en módulos"
              min={0}
              max={MAX_BORDER}
              value={options.border}
              onChange={(border) => set({ border })}
            />
          </div>
        </section>

        <footer className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-6 text-sm text-muted">
          <span>Jose Boullosa</span>
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-6 items-center underline underline-offset-4 hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </footer>
      </main>
    </div>
  );
}
