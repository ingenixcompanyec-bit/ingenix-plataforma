/**
 * Esquema de dimensiones de un rodamiento rígido de bolas (corte transversal), dibujado a escala
 * a partir de d, D y B, al estilo de los catálogos de fabricante.
 */
export function EsquemaRodamiento({ d, D, B }: { d: number; D: number; B: number }) {
  const alto = 230, k = alto / D, w = Math.max(B * k, 46);
  const x0 = 120, cy = 150, xm = x0 + w / 2;
  const rO = (D / 2) * k, rI = (d / 2) * k, paso = ((D + d) / 4) * k, bola = 0.3 * (D - d) * k;
  const rOi = paso + bola * 0.32, rIo = paso - bola * 0.32, chaf = Math.min(3, w * 0.06);
  const anillo = (y1: number, y2: number) => {
    const top = Math.min(y1, y2), h = Math.abs(y2 - y1);
    return <rect x={x0} y={top} width={w} height={h} rx={chaf} className="esq-anillo" />;
  };
  const mitad = (s: 1 | -1) => (
    <g>
      {anillo(cy - s * rO, cy - s * rOi)}
      {anillo(cy - s * rIo, cy - s * rI)}
      <circle cx={xm} cy={cy - s * paso} r={bola / 2} className="esq-bola" />
    </g>
  );
  const fmt = (n: number) => String(n).replace(".", ",");
  return (
    <svg className="esquema" viewBox="0 0 360 300" role="img" aria-label={`Esquema de dimensiones: d ${fmt(d)} mm, D ${fmt(D)} mm, B ${fmt(B)} mm`}>
      <defs>
        <pattern id="esq-rayado" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" className="esq-raya" /></pattern>
        <marker id="esq-f" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 10 5 0 9z" className="esq-flecha" /></marker>
      </defs>
      <line x1={x0 - 30} y1={cy} x2={x0 + w + 30} y2={cy} className="esq-eje" />
      {mitad(1)}{mitad(-1)}
      {/* D: diámetro exterior */}
      <line x1={x0 - 6} y1={cy - rO} x2={x0 - 44} y2={cy - rO} className="esq-ref" />
      <line x1={x0 - 6} y1={cy + rO} x2={x0 - 44} y2={cy + rO} className="esq-ref" />
      <line x1={x0 - 36} y1={cy - rO} x2={x0 - 36} y2={cy + rO} className="esq-cota" markerStart="url(#esq-f)" markerEnd="url(#esq-f)" />
      <text x={x0 - 44} y={cy} className="esq-txt" textAnchor="end" dominantBaseline="middle">D</text>
      {/* d: diámetro interior */}
      <line x1={x0 + w + 6} y1={cy - rI} x2={x0 + w + 44} y2={cy - rI} className="esq-ref" />
      <line x1={x0 + w + 6} y1={cy + rI} x2={x0 + w + 44} y2={cy + rI} className="esq-ref" />
      <line x1={x0 + w + 36} y1={cy - rI} x2={x0 + w + 36} y2={cy + rI} className="esq-cota" markerStart="url(#esq-f)" markerEnd="url(#esq-f)" />
      <text x={x0 + w + 46} y={cy} className="esq-txt" dominantBaseline="middle">d</text>
      {/* B: ancho */}
      <line x1={x0} y1={cy - rO - 6} x2={x0} y2={cy - rO - 26} className="esq-ref" />
      <line x1={x0 + w} y1={cy - rO - 6} x2={x0 + w} y2={cy - rO - 26} className="esq-ref" />
      <line x1={x0} y1={cy - rO - 18} x2={x0 + w} y2={cy - rO - 18} className="esq-cota" markerStart="url(#esq-f)" markerEnd="url(#esq-f)" />
      <text x={xm} y={cy - rO - 26} className="esq-txt" textAnchor="middle">B</text>
    </svg>
  );
}
