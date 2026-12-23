import { shapes, type Shape } from "../lib/qr";

const BODY = ["11010", "01101", "11011", "10110", "01011"];
const EYE = ["1111111", "1000001", "1011101", "1011101", "1011101", "1000001", "1111111"];

/** Módulo que se une a sus vecinos y solo redondea las puntas libres, como hace la API. */
function joinedCell(rows: string[], x: number, y: number, inset: { x: number; y: number }) {
  const filled = (dx: number, dy: number) => rows[y + dy]?.[x + dx] === "1";
  const [up, down] = inset.y ? [false, false] : [filled(0, -1), filled(0, 1)];
  const [left, right] = inset.x ? [false, false] : [filled(-1, 0), filled(1, 0)];
  const [x0, x1, y0, y1] = [x + inset.x, x + 1 - inset.x, y + inset.y, y + 1 - inset.y];
  const radius = Math.min(x1 - x0, y1 - y0) / 2;
  const [tl, tr, br, bl] = [up || left, up || right, down || right, down || left].map((joined) => (joined ? 0 : radius));
  return `M${x0 + tl} ${y0}H${x1 - tr}A${tr} ${tr} 0 0 1 ${x1} ${y0 + tr}V${y1 - br}A${br} ${br} 0 0 1 ${x1 - br} ${y1}H${x0 + bl}A${bl} ${bl} 0 0 1 ${x0} ${y1 - bl}V${y0 + tl}A${tl} ${tl} 0 0 1 ${x0 + tl} ${y0}Z`;
}

function cellPath(shape: Shape, rows: string[], x: number, y: number, isEye: boolean) {
  switch (shape) {
    case "square":
      return `M${x} ${y}h1v1h-1Z`;
    case "gapped":
      return `M${x + 0.1} ${y + 0.1}h.8v.8h-.8Z`;
    case "dots":
      return `M${x} ${y + 0.5}a.5 .5 0 1 0 1 0a.5 .5 0 1 0 -1 0Z`;
    case "rounded":
      // En las esquinas la API redondea cada módulo por separado.
      return isEye
        ? `M${x + 0.35} ${y + 0.1}h.3a.25 .25 0 0 1 .25 .25v.3a.25 .25 0 0 1 -.25 .25h-.3a.25 .25 0 0 1 -.25 -.25v-.3a.25 .25 0 0 1 .25 -.25Z`
        : joinedCell(rows, x, y, { x: 0, y: 0 });
    case "bars-vertical":
      return joinedCell(rows, x, y, { x: 0.1, y: 0 });
    case "bars-horizontal":
      return joinedCell(rows, x, y, { x: 0, y: 0.1 });
  }
}

function Glyph({ shape, rows, isEye }: { shape: Shape; rows: string[]; isEye: boolean }) {
  const path = rows
    .flatMap((row, y) => [...row].map((cell, x) => (cell === "1" ? cellPath(shape, rows, x, y, isEye) : "")))
    .join("");
  // Un único trazado evita las líneas claras entre módulos contiguos.
  return (
    <svg viewBox={`0 0 ${rows.length} ${rows.length}`} className="h-8 w-8" fill="currentColor" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

type Props = { legend: string; name: string; kind: "body" | "eye"; value: Shape; onChange: (shape: Shape) => void };

export function ShapePicker({ legend, name, kind, value, onChange }: Props) {
  const selected = shapes.find((s) => s.value === value);
  return (
    <fieldset>
      <legend className="field-label">
        {legend}: <span className="font-normal text-muted">{selected?.label.toLowerCase()}</span>
      </legend>
      <div className="mt-2 grid grid-cols-6 gap-1.5">
        {shapes.map((shape) => (
          <label key={shape.value} title={shape.label} className="choice aspect-square">
            <input
              type="radio"
              className="sr-only"
              name={name}
              value={shape.value}
              checked={value === shape.value}
              onChange={() => onChange(shape.value)}
              aria-label={shape.label}
            />
            <Glyph shape={shape.value} rows={kind === "body" ? BODY : EYE} isEye={kind === "eye"} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
