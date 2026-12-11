import { PROVEEDORES } from './datos.js';

const normal = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** HU-03 · Catálogo de proveedores con filtro por categoría y búsqueda (RF-03). */
export function filtrarProveedores({ categoria = 'todas', texto = '', orden = 'cercania' } = {}, proveedores = PROVEEDORES) {
  const t = normal(texto.trim());
  const lista = proveedores.filter((p) =>
    (categoria === 'todas' || p.categorias.includes(categoria)) &&
    (!t || normal(p.nombre).includes(t) || normal(p.barrio).includes(t) || p.servicios.some((s) => normal(s.nombre).includes(t))));
  const criterio = orden === 'calificacion'
    ? (a, b) => b.calificacion - a.calificacion
    : (a, b) => a.distanciaKm - b.distanciaKm;
  return lista.sort(criterio);
}

export function proveedor(id) {
  return PROVEEDORES.find((p) => p.id === id) ?? null;
}

export const pesos = (v) => '$' + v.toLocaleString('es-CO');
