/** Persistencia en el navegador. En las pruebas se usa la versión en memoria. */
export class AlmacenNavegador {
  leer(clave, porDefecto) {
    try {
      const v = localStorage.getItem('petcare_' + clave);
      return v === null ? porDefecto : JSON.parse(v);
    } catch { return porDefecto; }
  }
  guardar(clave, valor) {
    try { localStorage.setItem('petcare_' + clave, JSON.stringify(valor)); } catch { /* almacenamiento lleno o bloqueado */ }
  }
  borrar(clave) {
    try { localStorage.removeItem('petcare_' + clave); } catch { /* sin acceso */ }
  }
}

export class AlmacenMemoria {
  constructor() { this.datos = new Map(); }
  leer(clave, porDefecto) { return this.datos.has(clave) ? structuredClone(this.datos.get(clave)) : porDefecto; }
  guardar(clave, valor) { this.datos.set(clave, structuredClone(valor)); }
  borrar(clave) { this.datos.delete(clave); }
}

/** Resumen SHA-256 en hexadecimal (RNF-02: las contraseñas no se guardan en texto plano). */
export async function resumir(texto) {
  const datos = new TextEncoder().encode(texto);
  const hash = await crypto.subtle.digest('SHA-256', datos);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
