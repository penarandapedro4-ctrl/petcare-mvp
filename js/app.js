import { AlmacenNavegador } from './almacen.js';
import { ServicioAuth } from './auth.js';
import { ESPECIES, ServicioMascotas } from './mascotas.js';
import { filtrarProveedores, pesos, proveedor } from './catalogo.js';
import { CATEGORIAS } from './datos.js';
import { ESTADOS, ServicioCitas, citasIniciales, fechaISO } from './citas.js';
import { ICONOS as I } from './iconos.js';

const almacen = new AlmacenNavegador();
const auth = new ServicioAuth(almacen);
const mascotas = new ServicioMascotas(almacen);
const citas = new ServicioCitas(almacen);
if (!almacen.leer('citas', null)) almacen.guardar('citas', citasIniciales());

const raiz = document.getElementById('app');
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const fechaCorta = (iso) => { const d = new Date(iso + 'T12:00:00'); return { dia: d.getDate(), mes: MESES[d.getMonth()].slice(0, 3) }; };
const fechaLarga = (iso) => { const d = new Date(iso + 'T12:00:00'); return d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }); };
const insignia = (estado) => `<span class="estado ${estado}">${ESTADOS[estado]}</span>`;

// Estado temporal de la pantalla de reserva
const reserva = { proveedorId: null, mes: null, fecha: null, hora: null, servicio: null, mascotaId: null };
let filtros = { categoria: 'todas', texto: '', orden: 'cercania' };
let rolIngreso = 'propietario';
let rolRegistro = 'propietario';
let avisoPendiente = null; // mensaje que se muestra en la siguiente pantalla

function aviso(texto, tipo = 'ok') {
  const caja = document.getElementById('aviso');
  caja.textContent = texto;
  caja.className = `aviso visible ${tipo}`;
  clearTimeout(aviso.t);
  aviso.t = setTimeout(() => { caja.className = 'aviso'; }, 3500);
}

function navegacion(usuario, activa) {
  const items = usuario.rol === 'proveedor'
    ? [['#agenda', 'agenda', 'Solicitudes']]
    : [['#inicio', 'inicio', 'Inicio'], ['#mascotas', 'huella', 'Mis mascotas'], ['#buscar', 'buscar', 'Buscar servicios'], ['#citas', 'calendario', 'Citas']];
  return `<nav class="barra-inferior" aria-label="Navegación principal">${items.map(([h, i, t]) =>
    `<a href="${h}" class="${activa === h ? 'activa' : ''}" ${activa === h ? 'aria-current="page"' : ''}>${I[i]}<span>${t}</span></a>`).join('')}
    <button class="salir" data-accion="salir" title="Cerrar sesión">${I.salir}<span>Salir</span></button></nav>`;
}

const marca = `<div class="marca"><span class="logo">${I.huella}</span>PetCare</div>`;

// ---------- Pantallas ----------
const PANTALLAS = {
  ingreso() {
    return `<main class="pantalla publica">
      ${marca}
      <div class="portada" role="img" aria-label="Ilustración de una mascota"><span>${I.huella}</span><p>${I.corazon} Su bienestar, siempre contigo</p></div>
      <h1>Iniciar sesión</h1><p class="sub">El mejor cuidado comienza aquí</p>
      <form id="form-ingreso" novalidate>
        <label>Correo electrónico<span class="campo">${I.correo}<input name="correo" type="email" autocomplete="username" placeholder="laura@ejemplo.com" required></span></label>
        <label>Contraseña<span class="campo">${I.candado}<input name="clave" type="password" autocomplete="current-password" placeholder="Mínimo 8 caracteres" required></span></label>
        <p class="etiqueta">Quiero ingresar como</p>
        <div class="selector-rol" role="radiogroup" aria-label="Tipo de ingreso">
          ${['propietario', 'proveedor'].map((r) => `<button type="button" role="radio" aria-checked="${rolIngreso === r}" data-rol-ingreso="${r}" class="${rolIngreso === r ? 'activo' : ''}">${r === 'propietario' ? I.corazon + ' Propietario' : I.tienda + ' Proveedor'}</button>`).join('')}
        </div>
        <p class="error" id="error" role="alert"></p>
        <button class="primario" type="submit">Ingresar</button>
      </form>
      <p class="centro">¿No tienes cuenta? <a href="#registro">Regístrate</a></p>
      <details class="demo"><summary>Cuentas de prueba (datos simulados)</summary>
        <p><b>Propietaria:</b> laura@petcare.com · Laura2026*<br><b>Proveedor:</b> carlos@petcare.com · Carlos2026*</p></details>
    </main>`;
  },

  registro() {
    return `<main class="pantalla publica">
      <div class="cabecera"><a class="volver" href="#ingreso" aria-label="Volver">${I.atras}</a>${marca}</div>
      <h1>Crear cuenta</h1><p class="sub">Únete a una comunidad que cuida de quienes más quieres.</p>
      <form id="form-registro" novalidate>
        <label>Nombre completo<span class="campo">${I.persona}<input name="nombre" autocomplete="name" placeholder="Tu nombre y apellido"></span></label>
        <label>Correo<span class="campo">${I.correo}<input name="correo" type="email" autocomplete="email" placeholder="laura@ejemplo.com"></span></label>
        <label>Contraseña<span class="campo">${I.candado}<input name="clave" type="password" autocomplete="new-password" placeholder="Mínimo 8 caracteres"></span></label>
        <label>Teléfono<span class="campo">${I.telefono}<input name="telefono" inputmode="numeric" placeholder="300 123 4567"></span></label>
        <p class="etiqueta">Tipo de usuario</p>
        <div class="selector-rol" role="radiogroup" aria-label="Tipo de usuario">
          ${['propietario', 'proveedor'].map((r) => `<button type="button" role="radio" aria-checked="${rolRegistro === r}" data-rol-registro="${r}" class="${rolRegistro === r ? 'activo' : ''}">${r === 'propietario' ? I.corazon + ' Propietario' : I.tienda + ' Proveedor'}</button>`).join('')}
        </div>
        <p class="error" id="error" role="alert"></p>
        <button class="primario" type="submit">Registrarse</button>
      </form>
      <p class="centro">¿Ya tienes cuenta? <a href="#ingreso">Inicia sesión</a></p>
    </main>`;
  },

  inicio(u) {
    const propias = mascotas.deDueno(u.id);
    const proximas = citas.deDueno(u.id).filter((c) => ['pendiente', 'aceptada'].includes(c.estado)).slice(0, 3);
    const m = propias[0];
    return `<main class="pantalla">
      <div class="cabecera">${marca}<span class="icono-gris">${I.campana}</span></div>
      <section class="saludo"><h1>Hola, ${esc(u.nombre.split(' ')[0])}</h1><p>Un día más para cuidar de tu mejor amigo.</p></section>
      <div class="titulo-seccion"><h2>Mi compañero</h2><a href="#mascota-nueva">+ Añadir mascota</a></div>
      ${m ? `<a class="tarjeta-mascota" href="#mascotas"><div><span class="chip">${I.huella} ${esc(m.especie)}</span><strong>${esc(m.nombre)}</strong><small>${esc(m.raza)} · ${m.edad} ${m.edad === 1 ? 'año' : 'años'}</small><span class="enlace">Ver su perfil</span></div><span class="avatar">${I.huella}</span></a>`
    : `<a class="tarjeta vacia" href="#mascota-nueva">Registra a tu primera mascota para poder agendar citas.</a>`}
      <a class="acceso" href="#buscar"><span class="icono-verde">${I.buscar}</span><span><b>Encuentra su próximo cuidado</b><small>Profesionales cerca de ti</small></span><span class="flecha">›</span></a>
      <div class="titulo-seccion"><h2>Próximas citas</h2><a href="#citas">Ver todas</a></div>
      ${proximas.length ? proximas.map(tarjetaCita).join('') : '<p class="vacio">No tienes citas próximas.</p>'}
      ${navegacion(u, '#inicio')}
    </main>`;
  },

  mascotas(u) {
    const propias = mascotas.deDueno(u.id);
    return `<main class="pantalla">
      <div class="cabecera"><h1>Mis mascotas</h1><a class="boton-icono" href="#mascota-nueva" aria-label="Añadir mascota">${I.mas}</a></div>
      ${propias.map((m) => `<div class="tarjeta fila-mascota"><span class="avatar pequeno">${I.huella}</span><div><strong>${esc(m.nombre)}</strong><small>${esc(m.especie)} · ${esc(m.raza)} · ${m.edad} ${m.edad === 1 ? 'año' : 'años'}</small></div></div>`).join('') || '<p class="vacio">Aún no has registrado mascotas.</p>'}
      <a class="secundario ancho" href="#mascota-nueva">${I.mas} Registrar otra mascota</a>
      ${navegacion(u, '#mascotas')}
    </main>`;
  },

  'mascota-nueva'(u) {
    return `<main class="pantalla">
      <div class="cabecera"><a class="volver" href="#mascotas" aria-label="Volver">${I.atras}</a><div><h1>Nueva mascota</h1><p class="sub">Su historia empieza aquí</p></div></div>
      <form id="form-mascota" novalidate>
        <label>Nombre de la mascota<span class="campo">${I.huella}<input name="nombre" placeholder="Lucas"></span></label>
        <label>Especie<span class="campo">${I.corazon}<select name="especie"><option value="">Seleccione…</option>${ESPECIES.map((e) => `<option>${e}</option>`).join('')}</select></span></label>
        <label>Raza<span class="campo">${I.corazon}<input name="raza" placeholder="Mestizo"></span></label>
        <label>Edad (años)<span class="campo">${I.calendario}<input name="edad" type="number" min="0" max="30" placeholder="3"></span></label>
        <p class="error" id="error" role="alert"></p>
        <button class="primario" type="submit">Guardar mascota</button>
      </form>
      ${navegacion(u, '#mascotas')}
    </main>`;
  },

  buscar(u) {
    const lista = filtrarProveedores(filtros);
    return `<main class="pantalla">
      <div class="cabecera"><div><h1>Buscar servicios</h1><p class="sub">${I.ubicacion} Cúcuta, Norte de Santander</p></div></div>
      <label class="campo busqueda">${I.buscar}<input id="texto" type="search" placeholder="¿Qué necesita tu mascota?" value="${esc(filtros.texto)}" aria-label="Buscar"></label>
      <div class="chips" role="group" aria-label="Categorías">
        ${[{ id: 'todas', nombre: 'Todas', icono: 'huella' }, ...CATEGORIAS].map((c) => `<button data-categoria="${c.id}" class="chip-filtro ${filtros.categoria === c.id ? 'activo' : ''}" aria-pressed="${filtros.categoria === c.id}">${I[c.icono]}${c.nombre}</button>`).join('')}
      </div>
      <div class="titulo-seccion"><p><b id="conteo">${lista.length}</b> profesionales cerca de ti</p>
        <select id="orden" aria-label="Ordenar"><option value="cercania" ${filtros.orden === 'cercania' ? 'selected' : ''}>Más cercanos</option><option value="calificacion" ${filtros.orden === 'calificacion' ? 'selected' : ''}>Mejor valorados</option></select></div>
      <div class="cuadricula">
        ${lista.map((p) => `<article class="tarjeta-proveedor">
          <div class="foto" style="background:${p.color}">${I[CATEGORIAS.find((c) => c.id === p.categorias[0]).icono]}<span class="distancia">${I.ubicacion}${p.distanciaKm.toLocaleString('es-CO')} km</span></div>
          <h3>${esc(p.nombre)}</h3><small>${p.categorias.map((c) => CATEGORIAS.find((x) => x.id === c).nombre).join(' · ')}</small>
          <span class="valoracion">${I.estrella} ${p.calificacion.toLocaleString('es-CO')} <small>(${p.resenas})</small></span>
          <a class="primario pequeno" href="#proveedor/${p.id}">Ver disponibilidad</a></article>`).join('') || '<p class="vacio">No hay profesionales con ese filtro.</p>'}
      </div>
      ${navegacion(u, '#buscar')}
    </main>`;
  },

  proveedor(u, id) {
    const p = proveedor(id);
    if (!p) return PANTALLAS.buscar(u);
    if (reserva.proveedorId !== id) Object.assign(reserva, { proveedorId: id, mes: null, fecha: null, hora: null, servicio: p.servicios[0].nombre, mascotaId: mascotas.deDueno(u.id)[0]?.id ?? null });
    const hoy = new Date();
    const mes = reserva.mes ?? new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    reserva.mes = mes;
    const propias = mascotas.deDueno(u.id);
    const libres = reserva.fecha ? citas.horariosLibres(id, reserva.fecha) : [];
    return `<main class="pantalla">
      <div class="cabecera"><a class="volver" href="#buscar" aria-label="Volver">${I.atras}</a><div><h1>${esc(p.nombre)}</h1><p class="sub">${I.ubicacion} ${esc(p.barrio)} · ${p.distanciaKm.toLocaleString('es-CO')} km · ${I.estrella} ${p.calificacion.toLocaleString('es-CO')}</p></div></div>
      <p class="descripcion">${esc(p.descripcion)}</p>
      <h2>Servicios</h2>
      <div class="servicios" role="radiogroup" aria-label="Servicio">${p.servicios.map((s) => `<button role="radio" aria-checked="${reserva.servicio === s.nombre}" data-servicio="${esc(s.nombre)}" class="${reserva.servicio === s.nombre ? 'activo' : ''}"><span>${esc(s.nombre)}</span><b>${pesos(s.precio)}</b></button>`).join('')}</div>
      <h2>Mascota</h2>
      ${propias.length ? `<select id="mascota" aria-label="Mascota">${propias.map((m) => `<option value="${m.id}" ${reserva.mascotaId === m.id ? 'selected' : ''}>${esc(m.nombre)} (${esc(m.especie)})</option>`).join('')}</select>` : '<a class="tarjeta vacia" href="#mascota-nueva">Primero registra a tu mascota.</a>'}
      <div class="titulo-seccion"><h2>Agenda tu cita</h2><span class="icono-verde">${I.calendario}</span></div>
      ${calendario(mes, id)}
      <div class="titulo-seccion"><p class="etiqueta">Horarios disponibles</p><small>${reserva.fecha ? fechaLarga(reserva.fecha) : 'Seleccione un día'}</small></div>
      <div class="horarios">${reserva.fecha ? (libres.map((h) => `<button data-hora="${h}" class="${reserva.hora === h ? 'activo' : ''}" aria-pressed="${reserva.hora === h}">${h}</button>`).join('') || '<p class="vacio">No hay horarios libres ese día.</p>') : ''}</div>
      <p class="error" id="error" role="alert"></p>
      <div class="acciones-reserva">
        <a class="secundario" href="#buscar">Cancelar</a>
        <button class="primario" data-accion="reservar" ${reserva.fecha && reserva.hora && propias.length ? '' : 'disabled'}>Confirmar reserva</button>
      </div>
      ${navegacion(u, '#buscar')}
    </main>`;
  },

  citas(u) {
    const todas = citas.deDueno(u.id);
    return `<main class="pantalla">
      <div class="cabecera"><h1>Mis citas</h1></div>
      ${todas.length ? todas.map((c) => tarjetaCita(c, true)).join('') : '<p class="vacio">Aún no has solicitado citas. <a href="#buscar">Buscar servicios</a></p>'}
      ${navegacion(u, '#citas')}
    </main>`;
  },

  agenda(u) {
    const p = proveedor(u.proveedorId);
    const todas = p ? citas.deProveedor(p.id) : [];
    const pendientes = todas.filter((c) => c.estado === 'pendiente');
    return `<main class="pantalla">
      <div class="cabecera">${marca}<span class="icono-gris">${I.campana}</span></div>
      <section class="saludo"><h1>Hola, ${esc(u.nombre)}</h1><p>${p ? esc(p.nombre) : 'Proveedor sin negocio asociado'}</p></section>
      <div class="resumen">
        <div><b>${pendientes.length}</b><small>Por confirmar</small></div>
        <div><b>${todas.filter((c) => c.estado === 'aceptada').length}</b><small>Aceptadas</small></div>
        <div><b>${todas.filter((c) => c.estado === 'rechazada').length}</b><small>Rechazadas</small></div>
      </div>
      <h2>Solicitudes recibidas</h2>
      ${todas.length ? todas.map((c) => {
        const m = mascotas.buscar(c.mascotaId);
        const d = auth.usuarios.find((x) => x.id === c.duenoId);
        const f = fechaCorta(c.fecha);
        return `<article class="cita ${c.estado}"><div class="fecha"><b>${f.dia}</b><small>${f.mes}</small></div>
          <div class="detalle"><strong>${esc(c.servicio)}</strong><small>${esc(m?.nombre ?? 'Mascota')} · ${esc(d?.nombre ?? 'Propietario')} · ${c.hora}</small>${insignia(c.estado)}
          ${c.estado === 'pendiente' ? `<div class="acciones-cita"><button class="secundario pequeno" data-cambiar="rechazada" data-cita="${c.id}">Rechazar</button><button class="primario pequeno" data-cambiar="aceptada" data-cita="${c.id}">Aceptar</button></div>` : ''}</div></article>`;
      }).join('') : '<p class="vacio">Todavía no hay solicitudes.</p>'}
      ${navegacion(u, '#agenda')}
    </main>`;
  },
};

function tarjetaCita(c, conAcciones = false) {
  const p = proveedor(c.proveedorId);
  const m = mascotas.buscar(c.mascotaId);
  const f = fechaCorta(c.fecha);
  return `<article class="cita ${c.estado}"><div class="fecha"><b>${f.dia}</b><small>${f.mes}</small></div>
    <div class="detalle"><strong>${esc(c.servicio)}</strong><small>${esc(m?.nombre ?? '')} · ${esc(p?.nombre ?? '')} · ${c.hora}</small>${insignia(c.estado)}
    ${conAcciones && c.estado === 'pendiente' ? `<div class="acciones-cita"><button class="secundario pequeno" data-cambiar="cancelada" data-cita="${c.id}">Cancelar solicitud</button></div>` : ''}</div></article>`;
}

function calendario(mes, proveedorId) {
  const hoy = fechaISO(new Date());
  const anio = mes.getFullYear();
  const m = mes.getMonth();
  const primero = (new Date(anio, m, 1).getDay() + 6) % 7; // semana inicia el lunes
  const dias = new Date(anio, m + 1, 0).getDate();
  const celdas = [];
  for (let i = 0; i < primero; i++) celdas.push('<span></span>');
  for (let d = 1; d <= dias; d++) {
    const iso = fechaISO(new Date(anio, m, d));
    const libre = citas.horariosLibres(proveedorId, iso).length > 0;
    celdas.push(`<button data-fecha="${iso}" ${libre ? '' : 'disabled'} class="${reserva.fecha === iso ? 'activo' : ''} ${iso === hoy ? 'hoy' : ''}" aria-label="${fechaLarga(iso)}${libre ? '' : ', sin disponibilidad'}">${d}</button>`);
  }
  const esMesActual = anio === new Date().getFullYear() && m === new Date().getMonth();
  return `<div class="calendario">
    <div class="mes"><button data-mes="-1" ${esMesActual ? 'disabled' : ''} aria-label="Mes anterior">‹</button><b>${MESES[m][0].toUpperCase() + MESES[m].slice(1)} ${anio}</b><button data-mes="1" aria-label="Mes siguiente">›</button></div>
    <div class="dias-semana">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => `<span>${d}</span>`).join('')}</div>
    <div class="dias">${celdas.join('')}</div></div>`;
}

// ---------- Enrutador con control de acceso ----------
const RUTAS = {
  ingreso: { publica: true }, registro: { publica: true },
  inicio: { rol: 'propietario' }, mascotas: { rol: 'propietario' }, 'mascota-nueva': { rol: 'propietario' },
  buscar: { rol: 'propietario' }, proveedor: { rol: 'propietario' }, citas: { rol: 'propietario' },
  agenda: { rol: 'proveedor' },
};
const inicioDe = (u) => (u.rol === 'proveedor' ? 'agenda' : 'inicio');

function pintar() {
  const [ruta, parametro] = location.hash.slice(1).split('/');
  const u = auth.sesion();
  const def = RUTAS[ruta];
  if (!def) return void (location.hash = u ? inicioDe(u) : 'ingreso');
  if (def.publica && u) return void (location.hash = inicioDe(u));
  if (!def.publica && !u) return void (location.hash = 'ingreso');
  if (def.rol && u.rol !== def.rol) return void (location.hash = inicioDe(u));
  raiz.innerHTML = PANTALLAS[ruta](u, parametro);
  if (pintar.ruta !== ruta) document.getElementById('aviso').className = 'aviso'; // M1: el aviso no pasa a otra pantalla
  pintar.ruta = ruta;
  if (avisoPendiente) { aviso(avisoPendiente); avisoPendiente = null; }
  document.title = `PetCare · ${raiz.querySelector('h1')?.textContent ?? ''}`;
  window.scrollTo(0, 0);
}

function repintarConservandoScroll() {
  const y = window.scrollY;
  pintar();
  window.scrollTo(0, y);
}

const error = (msg) => { const e = document.getElementById('error'); if (e) e.textContent = msg; };
const datos = (form) => Object.fromEntries(new FormData(form));

// ---------- Eventos ----------
raiz.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const f = ev.target;
  try {
    if (f.id === 'form-ingreso') {
      const d = datos(f);
      if (!d.correo || !d.clave) throw new Error('Escriba el correo y la contraseña.');
      const u = await auth.ingresar(d.correo, d.clave, rolIngreso);
      location.hash = inicioDe(u);
    } else if (f.id === 'form-registro') {
      const u = await auth.registrar({ ...datos(f), rol: rolRegistro });
      location.hash = inicioDe(u);
      avisoPendiente = `Cuenta creada. ¡Te damos la bienvenida, ${u.nombre.split(' ')[0]}!`;
    } else if (f.id === 'form-mascota') {
      const m = mascotas.registrar(auth.sesion().id, datos(f));
      location.hash = 'mascotas';
      avisoPendiente = `Se registró a ${m.nombre} en tu perfil.`;
    }
  } catch (e) { error(e.message); }
});

raiz.addEventListener('click', (ev) => {
  const b = ev.target.closest('button, [data-accion]');
  if (!b) return;
  const u = auth.sesion();
  try {
    if (b.dataset.rolIngreso) { rolIngreso = b.dataset.rolIngreso; marcarRol(b); }
    else if (b.dataset.rolRegistro) { rolRegistro = b.dataset.rolRegistro; marcarRol(b); }
    else if (b.dataset.accion === 'salir') { auth.salir(); location.hash = 'ingreso'; }
    else if (b.dataset.categoria) { filtros.categoria = b.dataset.categoria; repintarConservandoScroll(); }
    else if (b.dataset.servicio) { reserva.servicio = b.dataset.servicio; repintarConservandoScroll(); }
    else if (b.dataset.mes) { reserva.mes = new Date(reserva.mes.getFullYear(), reserva.mes.getMonth() + Number(b.dataset.mes), 1); repintarConservandoScroll(); }
    else if (b.dataset.fecha) { reserva.fecha = b.dataset.fecha; reserva.hora = null; repintarConservandoScroll(); }
    else if (b.dataset.hora) { reserva.hora = b.dataset.hora; repintarConservandoScroll(); }
    else if (b.dataset.accion === 'reservar') {
      const c = citas.solicitar({ duenoId: u.id, mascotaId: reserva.mascotaId, proveedorId: reserva.proveedorId, servicio: reserva.servicio, fecha: reserva.fecha, hora: reserva.hora });
      Object.assign(reserva, { proveedorId: null });
      location.hash = 'citas';
      avisoPendiente = `Solicitud enviada a ${proveedor(c.proveedorId).nombre}. Estado: Pendiente.`;
    } else if (b.dataset.cambiar) {
      const c = citas.cambiarEstado(b.dataset.cita, b.dataset.cambiar, u);
      aviso(`Cita ${ESTADOS[c.estado].toLowerCase()}.`);
      repintarConservandoScroll();
    }
  } catch (e) { error(e.message); aviso(e.message, 'error'); }
});

raiz.addEventListener('input', (ev) => {
  if (ev.target.id === 'texto') {
    filtros.texto = ev.target.value;
    const pos = ev.target.selectionStart;
    repintarConservandoScroll();
    const campo = document.getElementById('texto');
    campo.focus();
    campo.setSelectionRange(pos, pos);
  }
});

raiz.addEventListener('change', (ev) => {
  if (ev.target.id === 'orden') { filtros.orden = ev.target.value; repintarConservandoScroll(); }
  if (ev.target.id === 'mascota') reserva.mascotaId = ev.target.value;
});

function marcarRol(boton) {
  boton.parentElement.querySelectorAll('button').forEach((x) => {
    x.classList.toggle('activo', x === boton);
    x.setAttribute('aria-checked', String(x === boton));
  });
}

window.addEventListener('hashchange', pintar);
pintar();
