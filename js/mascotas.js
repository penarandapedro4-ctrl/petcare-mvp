import { MASCOTAS_INICIALES } from './datos.js';

export const ESPECIES = ['Perro', 'Gato', 'Ave', 'Conejo', 'Otro'];

/** HU-02 · Perfil de la mascota (RF-02): un propietario puede tener varias mascotas. */
export class ServicioMascotas {
  constructor(almacen) {
    this.almacen = almacen;
    if (!this.almacen.leer('mascotas', null)) this.almacen.guardar('mascotas', MASCOTAS_INICIALES);
  }

  deDueno(duenoId) { return this.almacen.leer('mascotas', []).filter((m) => m.duenoId === duenoId); }

  buscar(id) { return this.almacen.leer('mascotas', []).find((m) => m.id === id) ?? null; }

  registrar(duenoId, { nombre, especie, raza, edad }) {
    const n = nombre.trim();
    const e = Number(edad);
    if (!n) throw new Error('Escriba el nombre de la mascota.');
    if (!ESPECIES.includes(especie)) throw new Error('Seleccione la especie.');
    if (!Number.isInteger(e) || e < 0 || e > 30) throw new Error('La edad debe ser un número entero entre 0 y 30.');
    if (this.deDueno(duenoId).some((m) => m.nombre.toLowerCase() === n.toLowerCase())) throw new Error(`Ya tiene una mascota llamada ${n}.`);
    const mascota = { id: 'm-' + Date.now().toString(36), duenoId, nombre: n, especie, raza: raza.trim() || 'Sin raza definida', edad: e };
    this.almacen.guardar('mascotas', [...this.almacen.leer('mascotas', []), mascota]);
    return mascota;
  }
}
