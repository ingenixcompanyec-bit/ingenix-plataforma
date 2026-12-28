"use client";
import { useSyncExternalStore } from "react";

/** Ítem de la cotización guardado en el navegador. */
export type ItemCot = { clave: string; tipo: "servicio" | "producto" | "especial"; ref: string; nombre: string; detalle: string; foto: string | null; cantidad: number };
const K = "ingenix-cot-v2";
let cache: ItemCot[] | null = null;
const oyentes = new Set<() => void>();
const VACIO: ItemCot[] = [];

function leer(): ItemCot[] {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(K) ?? "[]"); } catch { cache = []; }
  return cache!;
}
function guardar(v: ItemCot[]) {
  cache = v;
  try { localStorage.setItem(K, JSON.stringify(v)); } catch { /* sin almacenamiento */ }
  oyentes.forEach((f) => f());
}
const suscribir = (f: () => void) => {
  oyentes.add(f);
  const s = (e: StorageEvent) => { if (e.key === K) { cache = null; f(); } };
  window.addEventListener("storage", s);
  return () => { oyentes.delete(f); window.removeEventListener("storage", s); };
};
export const useCarrito = () => useSyncExternalStore(suscribir, leer, () => VACIO);

export const carrito = {
  agregar(it: Omit<ItemCot, "cantidad">, n = 1) {
    const l = leer(), ex = l.find((x) => x.clave === it.clave);
    guardar(ex ? l.map((x) => (x.clave === it.clave ? { ...x, cantidad: x.cantidad + n } : x)) : [...l, { ...it, cantidad: n }]);
    avisar(`${it.nombre} agregado a su cotización`);
  },
  cantidad(clave: string, n: number) { guardar(leer().map((x) => (x.clave === clave ? { ...x, cantidad: Math.max(1, Math.min(100000, n || 1)) } : x))); },
  quitar(clave: string) { guardar(leer().filter((x) => x.clave !== clave)); },
  vaciar() { guardar([]); },
};

/** Aviso breve en pantalla (lo pinta <Aviso/>). */
export const avisar = (texto: string) => window.dispatchEvent(new CustomEvent("ingenix:aviso", { detail: texto }));
