import type { ReactNode } from "react";

/** Se vuelve a montar en cada navegación: da una transición suave de entrada a cada página. */
export default function Plantilla({ children }: { children: ReactNode }) {
  return <div className="pagina">{children}</div>;
}
