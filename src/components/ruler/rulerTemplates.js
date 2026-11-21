// Ruler templates: each defines tick heights, line widths, font, and fontSize
// tickStyle: { majorH, halfH, minorH, majorLW, halfLW, minorLW, outlineLW }
// Heights are in mm (for PDF) and will be scaled for canvas preview

export const TEMPLATES = [
  {
    id: "engineering",
    label: "工程用",
    description: "精密細線、數字小",
    font: "'Courier New', monospace",
    fontSize: 8,
    numberStyle: "arabic",
    tick: {
      majorH: 0.70,   // fraction of 1cm in PDF pts
      halfH: 0.50,
      minorH: 0.30,
      majorLW: 1.0,
      halfLW: 0.6,
      minorLW: 0.3,
      outlineLW: 1.0,
    },
    // canvas preview tick heights in px (at SCALE=3 px/mm)
    preview: {
      majorH: 30, halfH: 20, minorH: 10,
      majorLW: 1.5, minorLW: 0.5,
    },
  },
  {
    id: "stationery",
    label: "文具用",
    description: "清晰粗線、字體大",
    font: "Georgia, serif",
    fontSize: 14,
    numberStyle: "arabic",
    tick: {
      majorH: 0.65,
      halfH: 0.42,
      minorH: 0.22,
      majorLW: 1.6,
      halfLW: 1.0,
      minorLW: 0.5,
      outlineLW: 1.4,
    },
    preview: {
      majorH: 28, halfH: 18, minorH: 9,
      majorLW: 2.5, minorLW: 1,
    },
  },
  {
    id: "measurement",
    label: "測量用",
    description: "雙側刻度、國字標示",
    font: "Arial, sans-serif",
    fontSize: 11,
    numberStyle: "chinese",
    tick: {
      majorH: 0.70,
      halfH: 0.48,
      minorH: 0.28,
      majorLW: 1.2,
      halfLW: 0.7,
      minorLW: 0.35,
      outlineLW: 1.1,
    },
    preview: {
      majorH: 30, halfH: 20, minorH: 11,
      majorLW: 2, minorLW: 0.7,
    },
    doubleSided: true,
  },
];