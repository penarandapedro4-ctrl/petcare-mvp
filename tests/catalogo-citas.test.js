import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AlmacenMemoria } from '../js/almacen.js';
import { filtrarProveedores } from '../js/catalogo.js';
import { ServicioCitas } from '../js/citas.js';

// Reloj fijo: jueves 10 de diciembre de 2026, 8:00 a. m.
const reloj = () => new Date(2026, 11, 10, 8, 0);
const laura = { id: 'u-laura', rol: 'propietario' };
const carlos = { id: 'u-carlos', rol: 'proveedor', proveedorId: 'vetvida' };
const nueva = (s, extra = {}) => s.solicitar({ duenoId: 'u-laura', mascotaId: 'm-lucas', proveedorId: 'vetvida', servicio: 'Revisión general', fecha: '2026-12-11', hora: '10:00', ...extra });

test('HU-03: filtra por categoría y ordena por cercanía o calificación (RF-03)', () => {
  assert.deepEqual(filtrarProveedores({ categoria: 'veterinaria' }).map((p) => p.id), ['vetvida', 'animalia']);
  assert.equal(filtrarProveedores({ categoria: 'peluqueria', orden: 'calificacion' })[0].id, 'huellitas');
  assert.equal(filtrarProveedores().length, 5);
});

test('HU-03: la búsqueda ignora tildes y mayúsculas y busca en servicios y barrios', () => {
  assert.deepEqual(filtrarProveedores({ texto: 'VACUNA' }).map((p) => p.id), ['vetvida', 'animalia']);
  assert.deepEqual(filtrarProveedores({ texto: 'riviera' }).map((p) => p.id), ['huellitas']);
  assert.deepEqual(filtrarProveedores({ texto: 'bano' }).map((p) => p.id), ['huellitas']);
});

test('RNF-01: filtrar el catálogo tarda mucho menos de 2 segundos', () => {
  const inicio = performance.now();
  for (let i = 0; i < 1000; i++) filtrarProveedores({ categoria: 'veterinaria', texto: 'consulta' });
  assert.ok(performance.now() - inicio < 2000);
});

test('HU-04: la solicitud queda Pendiente y ocupa el horario (RF-04)', () => {
  const s = new ServicioCitas(new AlmacenMemoria(), reloj);
  assert.deepEqual(s.horariosLibres('vetvida', '2026-12-11'), ['09:00', '10:00', '11:30', '16:00']);
  const c = nueva(s);
  assert.equal(c.estado, 'pendiente');
  assert.deepEqual(s.horariosLibres('vetvida', '2026-12-11'), ['09:00', '11:30', '16:00']);
  assert.throws(() => nueva(s), /ya no está disponible/);
});

test('HU-04: no se agenda en domingos, días pasados ni horas que ya pasaron', () => {
  const s = new ServicioCitas(new AlmacenMemoria(), () => new Date(2026, 11, 10, 10, 30));
  assert.deepEqual(s.horariosLibres('vetvida', '2026-12-13'), []); // domingo
  assert.deepEqual(s.horariosLibres('vetvida', '2026-12-09'), []); // ayer
  assert.deepEqual(s.horariosLibres('vetvida', '2026-12-10'), ['11:30', '16:00']); // hoy después de las 10:30
});

test('HU-04: valida mascota, servicio, fecha y hora', () => {
  const s = new ServicioCitas(new AlmacenMemoria(), reloj);
  assert.throws(() => nueva(s, { mascotaId: null }), /mascota/);
  assert.throws(() => nueva(s, { servicio: '' }), /servicio/);
  assert.throws(() => nueva(s, { hora: null }), /fecha y la hora/);
});

test('HU-05: solo el proveedor dueño acepta o rechaza; el propietario solo cancela', () => {
  const s = new ServicioCitas(new AlmacenMemoria(), reloj);
  const c1 = nueva(s);
  assert.throws(() => s.cambiarEstado(c1.id, 'aceptada', laura), /Solo el proveedor/);
  assert.throws(() => s.cambiarEstado(c1.id, 'aceptada', { ...carlos, proveedorId: 'animalia' }), /Solo el proveedor/);
  assert.equal(s.cambiarEstado(c1.id, 'aceptada', carlos).estado, 'aceptada');
  assert.throws(() => s.cambiarEstado(c1.id, 'rechazada', carlos), /ya está aceptada/);
  const c2 = nueva(s, { hora: '16:00' });
  assert.throws(() => s.cambiarEstado(c2.id, 'cancelada', carlos), /Solo el propietario/);
  assert.equal(s.cambiarEstado(c2.id, 'cancelada', laura).estado, 'cancelada');
  assert.deepEqual(s.horariosLibres('vetvida', '2026-12-11'), ['09:00', '11:30', '16:00']); // la cancelada libera el horario
  assert.equal(s.deDueno('u-laura')[0].historial.length, 2);
});
