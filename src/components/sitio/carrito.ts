"use client";
import { useSyncExternalStore } from "react";

/** Ítem de la cotización guardado en el navegador. */
export type ItemCot = { clave: string; tipo: "servicio" | "producto" | "especial"; ref: string; nombre: string; detalle: string; foto: string | null; cantidad: number };
/** Ítem de la bolsa de compra (el precio real lo recalcula el servidor al pagar). */
export type ItemBolsa = { clave: string; ref: string; nombre: string; foto: string | null; url: string; precio: number; peso: number; cantidad: number };

/** Lista guardada en localStorage y compartida entre pestañas. */
function almacen<T>(K: string) {
  let cache: T[] | null = null;
  const oyentes = new Set<() => void>();
  const VACIO: T[] = [];
  const leer = (): T[] => {
    if (cache) return cache;
    try { cache = JSON.parse(localStorage.getItem(K) ?? "[]"); } catch { cache = []; }
    return cache!;
  };
  const guardar = (v: T[]) => {
    cache = v;
    try { localStorage.setItem(K, JSON.stringify(v)); } catch { /* sin almacenamiento */ }
    oyentes.forEach((f) => f());
  };
  const suscribir = (f: () => void) => {
    oyentes.add(f);
    const s = (e: StorageEvent) => { if (e.key === K) { cache = null; f(); } };
    window.addEventListener("storage", s);
    return () => { oyentes.delete(f); window.removeEventListener("storage", s); };
  };
  const useLista = () => useSyncExternalStore(suscribir, leer, () => VACIO);
  return { leer, guardar, usar: useLista };
}

const cot = almacen<ItemCot>("ingenix-cot-v2");
const { leer, guardar } = cot;
export const useCarrito = cot.usar;

const b = almacen<ItemBolsa>("ingenix-bolsa-v1");
export const useBolsa = b.usar;
export const bolsa = {
  agregar(it: Omit<ItemBolsa, "cantidad">, n = 1) {
    const l = b.leer(), ex = l.find((x) => x.clave === it.clave);
    b.guardar(ex ? l.map((x) => (x.clave === it.clave ? { ...it, cantidad: Math.min(10000, x.cantidad + n) } : x)) : [...l, { ...it, cantidad: n }]);
    avisar(`${it.nombre} se agregó a su carrito`, "/bolsa", "Ver carrito");
  },
  cantidad(clave: string, n: number) { b.guardar(b.leer().map((x) => (x.clave === clave ? { ...x, cantidad: Math.max(1, Math.min(10000, n || 1)) } : x))); },
  quitar(clave: string) { b.guardar(b.leer().filter((x) => x.clave !== clave)); },
  vaciar() { b.guardar([]); },
};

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
export const avisar = (texto: string, href = "/cotizacion", enlace = "Ver cotización") =>
  window.dispatchEvent(new CustomEvent("ingenix:aviso", { detail: { texto, href, enlace } }));
