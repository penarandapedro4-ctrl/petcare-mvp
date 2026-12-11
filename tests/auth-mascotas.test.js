import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AlmacenMemoria, resumir } from '../js/almacen.js';
import { ServicioAuth } from '../js/auth.js';
import { ServicioMascotas } from '../js/mascotas.js';

test('RNF-02: la contraseña se guarda como resumen SHA-256, nunca en texto plano', async () => {
  const auth = new ServicioAuth(new AlmacenMemoria());
  const u = await auth.registrar({ nombre: 'Ana Ruiz', correo: 'Ana@Correo.com', clave: 'Segura123', telefono: '300 111 2233', rol: 'propietario' });
  assert.equal(u.correo, 'ana@correo.com');
  assert.equal(u.clave, await resumir('Segura123'));
  assert.notEqual(u.clave, 'Segura123');
});

test('HU-01: ingresa con el rol correcto y rechaza el rol equivocado', async () => {
  const auth = new ServicioAuth(new AlmacenMemoria());
  const u = await auth.ingresar('laura@petcare.com', 'Laura2026*', 'propietario');
  assert.equal(u.nombre, 'Laura Martínez');
  assert.equal(auth.sesion().id, 'u-laura');
  await assert.rejects(auth.ingresar('laura@petcare.com', 'Laura2026*', 'proveedor'), /registrada como propietario/);
  await assert.rejects(auth.ingresar('laura@petcare.com', 'otra', 'propietario'), /incorrectos/);
  auth.salir();
  assert.equal(auth.sesion(), null);
});

test('HU-01: el registro valida los datos y no permite correos repetidos', async () => {
  const auth = new ServicioAuth(new AlmacenMemoria());
  const base = { nombre: 'Ana Ruiz', correo: 'ana@correo.com', clave: 'Segura123', telefono: '3001112233', rol: 'propietario' };
  await assert.rejects(auth.registrar({ ...base, clave: 'corta' }), /mínimo 8/);
  await assert.rejects(auth.registrar({ ...base, correo: 'sin-arroba' }), /correo no es válido/);
  await assert.rejects(auth.registrar({ ...base, telefono: '123' }), /10 dígitos/);
  await assert.rejects(auth.registrar({ ...base, correo: 'laura@petcare.com' }), /Ya existe/);
});

test('HU-02: registra varias mascotas por propietario y valida sus datos (RF-02)', () => {
  const s = new ServicioMascotas(new AlmacenMemoria());
  assert.equal(s.deDueno('u-laura').length, 1);
  const m = s.registrar('u-laura', { nombre: 'Mia', especie: 'Gato', raza: '', edad: '2' });
  assert.equal(m.raza, 'Sin raza definida');
  assert.equal(s.deDueno('u-laura').length, 2);
  assert.throws(() => s.registrar('u-laura', { nombre: 'lucas', especie: 'Perro', raza: '', edad: 3 }), /Ya tiene una mascota/);
  assert.throws(() => s.registrar('u-laura', { nombre: 'Toby', especie: '', raza: '', edad: 3 }), /especie/);
  assert.throws(() => s.registrar('u-laura', { nombre: 'Toby', especie: 'Perro', raza: '', edad: 'x' }), /edad/);
});
