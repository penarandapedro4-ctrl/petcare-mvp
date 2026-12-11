import { proveedor } from './catalogo.js';

export const ESTADOS = { pendiente: 'Pendiente', aceptada: 'Aceptada', rechazada: 'Rechazada', cancelada: 'Cancelada' };
const OCUPAN_HORARIO = ['pendiente', 'aceptada'];

const fechaISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** HU-04 · Solicitud de cita y gestión de su estado por el proveedor (RF-04). */
export class ServicioCitas {
  constructor(almacen, reloj = () => new Date()) {
    this.almacen = almacen;
    this.reloj = reloj;
  }

  get todas() { return this.almacen.leer('citas', []); }

  /** Horarios libres de un proveedor en una fecha (los domingos y los días pasados no hay atención). */
  horariosLibres(proveedorId, fecha) {
    const p = proveedor(proveedorId);
    if (!p) return [];
    const dia = new Date(fecha + 'T12:00:00');
    const hoy = fechaISO(this.reloj());
    if (dia.getDay() === 0 || fecha < hoy) return [];
    const ocupados = this.todas.filter((c) => c.proveedorId === proveedorId && c.fecha === fecha && OCUPAN_HORARIO.includes(c.estado)).map((c) => c.hora);
    return p.horarios.filter((h) => !ocupados.includes(h) && (fecha > hoy || h > this.horaActual()));
  }

  horaActual() {
    const d = this.reloj();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  solicitar({ duenoId, mascotaId, proveedorId, servicio, fecha, hora }) {
    if (!mascotaId) throw new Error('Seleccione la mascota que asistirá a la cita.');
    if (!servicio) throw new Error('Seleccione el servicio.');
    if (!fecha || !hora) throw new Error('Seleccione la fecha y la hora.');
    if (!this.horariosLibres(proveedorId, fecha).includes(hora)) throw new Error('Ese horario ya no está disponible. Elija otro.');
    const cita = {
      id: 'c-' + this.todas.length.toString().padStart(4, '0') + '-' + Date.now().toString(36),
      duenoId, mascotaId, proveedorId, servicio, fecha, hora,
      estado: 'pendiente',
      historial: [{ estado: 'pendiente', fecha: this.reloj().toISOString() }],
    };
    this.almacen.guardar('citas', [...this.todas, cita]);
    return cita;
  }

  deDueno(duenoId) { return this.ordenar(this.todas.filter((c) => c.duenoId === duenoId)); }

  deProveedor(proveedorId) { return this.ordenar(this.todas.filter((c) => c.proveedorId === proveedorId)); }

  ordenar(lista) { return lista.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)); }

  /** El proveedor acepta o rechaza; el propietario puede cancelar mientras esté pendiente. */
  cambiarEstado(citaId, nuevo, usuario) {
    const citas = this.todas;
    const cita = citas.find((c) => c.id === citaId);
    if (!cita) throw new Error('La cita no existe.');
    if (cita.estado !== 'pendiente') throw new Error(`La cita ya está ${ESTADOS[cita.estado].toLowerCase()}.`);
    const esProveedor = usuario.rol === 'proveedor' && usuario.proveedorId === cita.proveedorId;
    const esDueno = usuario.rol === 'propietario' && usuario.id === cita.duenoId;
    if ((nuevo === 'aceptada' || nuevo === 'rechazada') && !esProveedor) throw new Error('Solo el proveedor puede aceptar o rechazar la cita.');
    if (nuevo === 'cancelada' && !esDueno) throw new Error('Solo el propietario puede cancelar su solicitud.');
    if (!ESTADOS[nuevo] || nuevo === 'pendiente') throw new Error('Estado no válido.');
    cita.estado = nuevo;
    cita.historial.push({ estado: nuevo, fecha: this.reloj().toISOString() });
    this.almacen.guardar('citas', citas);
    return cita;
  }
}

export { fechaISO };

/** Citas simuladas iniciales para que el panel no arranque vacío. Se calculan a partir de la fecha actual. */
export function citasIniciales(hoy = new Date()) {
  const dia = (n) => {
    const d = new Date(hoy);
    d.setDate(d.getDate() + n);
    if (d.getDay() === 0) d.setDate(d.getDate() + 1); // sin atención los domingos
    return fechaISO(d);
  };
  const ahora = hoy.toISOString();
  return [
    { id: 'c-0001', duenoId: 'u-laura', mascotaId: 'm-lucas', proveedorId: 'vetvida', servicio: 'Revisión general', fecha: dia(2), hora: '10:00', estado: 'pendiente', historial: [{ estado: 'pendiente', fecha: ahora }] },
    { id: 'c-0002', duenoId: 'u-laura', mascotaId: 'm-lucas', proveedorId: 'huellitas', servicio: 'Baño y corte', fecha: dia(4), hora: '16:30', estado: 'aceptada', historial: [{ estado: 'pendiente', fecha: ahora }, { estado: 'aceptada', fecha: ahora }] },
  ];
}
