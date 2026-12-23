export type Format = "png" | "svg";
export type Level = "L" | "M" | "Q" | "H";
export type Shape = "square" | "dots" | "rounded" | "gapped" | "bars-vertical" | "bars-horizontal";

export type QrOptions = {
  data: string;
  format: Format;
  level: Level;
  boxSize: number;
  border: number;
  bodyShape: Shape;
  eyeShape: Shape;
  bodyColor: string;
  gradient: boolean;
  bodyColorTo: string;
  eyeColor: string;
  backColor: string;
};

export const MAX_DATA = 1024;
export const MAX_BOX_SIZE = 32;
export const MAX_BORDER = 10;
export const QUIET_ZONE = 4;
export const EXAMPLE_DATA = "https://qr.joboufra.es";

export const levels: { value: Level; label: string }[] = [
  { value: "L", label: "Baja" },
  { value: "M", label: "Media" },
  { value: "Q", label: "Alta" },
  { value: "H", label: "Máxima" },
];

export const shapes: { value: Shape; label: string }[] = [
  { value: "square", label: "Cuadrado" },
  { value: "gapped", label: "Separado" },
  { value: "rounded", label: "Redondeado" },
  { value: "dots", label: "Puntos" },
  { value: "bars-vertical", label: "Barras verticales" },
  { value: "bars-horizontal", label: "Barras horizontales" },
];

export const palettes = [
  { name: "Etiqueta", bodyColor: "#1b2fa8", eyeColor: "#c8102e", backColor: "#ffd23f" },
  { name: "Clásico", bodyColor: "#000000", eyeColor: "#000000", backColor: "#ffffff" },
  { name: "Bosque", bodyColor: "#0f5132", eyeColor: "#0a2e1d", backColor: "#cdeed6" },
  { name: "Ciruela", bodyColor: "#5b1a6b", eyeColor: "#b0124f", backColor: "#fbdcec" },
  { name: "Océano", bodyColor: "#0b4f6c", eyeColor: "#062c3d", backColor: "#bdeaf5" },
  { name: "Teja", bodyColor: "#8a2c0d", eyeColor: "#3d1408", backColor: "#ffd9c2" },
];

export const defaultOptions: QrOptions = {
  data: "",
  format: "png",
  level: "H",
  boxSize: 16,
  border: QUIET_ZONE,
  bodyShape: "gapped",
  eyeShape: "square",
  bodyColor: palettes[0].bodyColor,
  gradient: false,
  bodyColorTo: "#7a1fa2",
  eyeColor: palettes[0].eyeColor,
  backColor: palettes[0].backColor,
};

/** Cuerpo de la petición. El SVG de la API ignora formas y colores. */
export function toPayload(o: QrOptions) {
  const base = {
    data: o.data.trim() || EXAMPLE_DATA,
    format: o.format,
    error_correction: o.level,
    box_size: o.boxSize,
    border: o.border,
  };
  if (o.format === "svg") return base;
  return {
    ...base,
    style: o.bodyShape,
    eye_style: o.eyeShape,
    fill_color: o.bodyColor,
    fill_mode: o.gradient ? "gradient" : "solid",
    ...(o.gradient ? { fill_color_to: o.bodyColorTo } : {}),
    eye_color: o.eyeColor,
    back_color: o.backColor,
  };
}

export function parseHex(value: string): string | null {
  const match = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(value.trim());
  if (!match) return null;
  const hex = match[1].length === 3 ? match[1].replace(/./g, "$&$&") : match[1];
  return `#${hex.toLowerCase()}`;
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Negro o blanco: el que mejor se lee sobre el color dado (siempre supera 4,5:1). */
export function readableOn(background: string) {
  return contrast(background, "#000000") >= contrast(background, "#ffffff") ? "#000000" : "#ffffff";
}

/** Motivo por el que el código podría no leerse, o null si no hay ninguno. */
export function readingProblem(o: QrOptions): string | null {
  if (o.format === "png") {
    const inks = [o.bodyColor, o.eyeColor, ...(o.gradient ? [o.bodyColorTo] : [])];
    if (inks.some((c) => contrast(c, o.backColor) < 3)) {
      return "Hay poco contraste con el fondo y puede no leerse. Oscurece el código o aclara el fondo.";
    }
    if (inks.some((c) => luminance(c) > luminance(o.backColor))) {
      return "Algunos lectores no reconocen códigos claros sobre fondo oscuro. Pruébalo antes de imprimirlo.";
    }
  }
  if (o.format === "png" && o.eyeShape !== "square") {
    return "Algunos lectores solo reconocen las esquinas cuadradas. Pruébalo con tu móvil antes de imprimirlo.";
  }
  if (o.border < QUIET_ZONE) {
    return `Con un margen menor de ${QUIET_ZONE} puede no leerse si hay algo pegado al código.`;
  }
  return null;
}
