import { useEffect, useId, useState } from "react";
import { parseHex } from "../lib/qr";

type Props = { label: string; value: string; onChange: (hex: string) => void };

export function ColorField({ label, value, onChange }: Props) {
  const id = useId();
  const [text, setText] = useState(value);
  const invalid = parseHex(text) === null;

  useEffect(() => setText(value), [value]);

  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="mt-2 flex">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`${label}: abrir selector`}
          className="color-well"
        />
        <input
          id={id}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const hex = parseHex(e.target.value);
            // Con 3 cifras se espera a salir del campo: puede ser un código de 6 a medio escribir.
            if (hex && e.target.value.replace("#", "").trim().length === 6) onChange(hex);
          }}
          onFocus={(e) => e.target.select()}
          onBlur={() => {
            const hex = parseHex(text);
            if (hex) onChange(hex);
            setText(hex ?? value);
          }}
          maxLength={7}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-error` : undefined}
          className="h-11 w-full min-w-0 rounded-r-md border border-l-0 border-control bg-white px-3 tabular-nums aria-[invalid=true]:border-danger"
        />
      </div>
      {invalid ? (
        <p id={`${id}-error`} className="mt-1 text-sm text-danger">
          Usa un código como #1b2fa8.
        </p>
      ) : null}
    </div>
  );
}
