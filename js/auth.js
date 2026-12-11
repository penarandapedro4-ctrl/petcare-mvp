import { USUARIOS_INICIALES } from './datos.js';
import { resumir } from './almacen.js';

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** HU-01 · Registro e inicio de sesión diferenciado por rol (RF-01). */
export class ServicioAuth {
  constructor(almacen) {
    this.almacen = almacen;
    if (!this.almacen.leer('usuarios', null)) this.almacen.guardar('usuarios', USUARIOS_INICIALES);
  }

  get usuarios() { return this.almacen.leer('usuarios', []); }

  sesion() {
    const id = this.almacen.leer('sesion', null);
    return this.usuarios.find((u) => u.id === id) ?? null;
  }

  async ingresar(correo, clave, rol) {
    const u = this.usuarios.find((x) => x.correo === correo.trim().toLowerCase());
    if (!u || u.clave !== await resumir(clave)) throw new Error('Correo o contraseña incorrectos.');
    if (u.rol !== rol) throw new Error(`Esta cuenta está registrada como ${u.rol}. Cambie el tipo de ingreso.`);
    this.almacen.guardar('sesion', u.id);
    return u;
  }

  async registrar({ nombre, correo, clave, telefono, rol }) {
    const c = correo.trim().toLowerCase();
    if (nombre.trim().length < 3) throw new Error('Escriba su nombre completo.');
    if (!CORREO.test(c)) throw new Error('El correo no es válido.');
    if (clave.length < 8) throw new Error('La contraseña debe tener mínimo 8 caracteres.');
    if (!/^\d{10}$/.test(telefono.replace(/\s/g, ''))) throw new Error('El teléfono debe tener 10 dígitos.');
    if (!['propietario', 'proveedor'].includes(rol)) throw new Error('Seleccione el tipo de usuario.');
    if (this.usuarios.some((u) => u.correo === c)) throw new Error('Ya existe una cuenta con ese correo.');
    const usuario = { id: 'u-' + Date.now().toString(36), nombre: nombre.trim(), correo: c, telefono: telefono.replace(/\s/g, ''), rol, clave: await resumir(clave) };
    this.almacen.guardar('usuarios', [...this.usuarios, usuario]);
    this.almacen.guardar('sesion', usuario.id);
    return usuario;
  }

  salir() { this.almacen.borrar('sesion'); }
}
