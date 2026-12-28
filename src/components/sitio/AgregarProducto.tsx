"use client";
import { useState } from "react";
import { BotonAgregar, Cantidad } from "./Interactivos";

/** Cantidad + botón «Agregar a mi cotización» para la ficha de producto. */
export function AgregarProducto({ id, nombre, detalle, foto }: { id: string; nombre: string; detalle: string; foto: string | null }) {
  const [n, setN] = useState(1);
  return (
    <div className="ficha-act">
      <Cantidad valor={n} cambiar={setN} etiqueta={`Cantidad de ${nombre}`} />
      <BotonAgregar clase="btn" texto="Agregar a mi cotización" cantidad={n} item={{ clave: `p:${id}`, tipo: "producto", ref: id, nombre, detalle, foto }} />
    </div>
  );
}
