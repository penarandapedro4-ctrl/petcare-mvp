/**
 * DATOS SIMULADOS de PetCare (uso académico).
 * Los proveedores, usuarios y mascotas son ficticios; no corresponden a negocios ni personas reales.
 */

export const CATEGORIAS = [
  { id: 'veterinaria', nombre: 'Veterinaria', icono: 'cruz' },
  { id: 'peluqueria', nombre: 'Peluquería', icono: 'tijera' },
  { id: 'vacunacion', nombre: 'Vacunación', icono: 'jeringa' },
  { id: 'paseo', nombre: 'Paseo', icono: 'huella' },
];

export const PROVEEDORES = [
  {
    id: 'vetvida', nombre: 'Clínica VetVida', categorias: ['veterinaria', 'vacunacion'], barrio: 'Caobos', distanciaKm: 1.2,
    calificacion: 4.8, resenas: 126, color: '#D7F2E6', responsable: 'u-carlos',
    descripcion: 'Consulta general, vacunación y control de crecimiento para perros y gatos.',
    servicios: [{ nombre: 'Revisión general', precio: 60000 }, { nombre: 'Vacuna antirrábica', precio: 45000 }, { nombre: 'Desparasitación', precio: 35000 }],
    horarios: ['09:00', '10:00', '11:30', '16:00'],
  },
  {
    id: 'huellitas', nombre: 'Huellitas Spa', categorias: ['peluqueria'], barrio: 'La Riviera', distanciaKm: 2.4,
    calificacion: 4.9, resenas: 88, color: '#FDEBD3', responsable: null,
    descripcion: 'Baño, corte de raza y limpieza dental sin anestesia.',
    servicios: [{ nombre: 'Baño y corte', precio: 55000 }, { nombre: 'Baño medicado', precio: 48000 }],
    horarios: ['08:30', '10:00', '14:00', '16:30'],
  },
  {
    id: 'mimos', nombre: 'Mimos & Patas', categorias: ['peluqueria', 'paseo'], barrio: 'El Contento', distanciaKm: 3.1,
    calificacion: 4.6, resenas: 54, color: '#E3E9F6', responsable: null,
    descripcion: 'Peluquería canina y paseos grupales de una hora.',
    servicios: [{ nombre: 'Corte higiénico', precio: 35000 }, { nombre: 'Paseo de 1 hora', precio: 20000 }],
    horarios: ['07:00', '09:30', '15:00'],
  },
  {
    id: 'animalia', nombre: 'Centro Animalia', categorias: ['veterinaria', 'vacunacion'], barrio: 'Los Patios', distanciaKm: 6.8,
    calificacion: 4.7, resenas: 201, color: '#F6E3EC', responsable: null,
    descripcion: 'Medicina preventiva, laboratorio clínico y urgencias en horario extendido.',
    servicios: [{ nombre: 'Consulta preventiva', precio: 55000 }, { nombre: 'Plan de vacunas cachorro', precio: 120000 }],
    horarios: ['10:00', '13:00', '18:00', '19:30'],
  },
  {
    id: 'patitas', nombre: 'Paseos Patitas Felices', categorias: ['paseo'], barrio: 'Prados del Este', distanciaKm: 1.9,
    calificacion: 4.5, resenas: 37, color: '#FFF4C7', responsable: null,
    descripcion: 'Paseadores certificados con reporte de ruta al finalizar.',
    servicios: [{ nombre: 'Paseo individual', precio: 25000 }, { nombre: 'Paseo grupal', precio: 15000 }],
    horarios: ['06:30', '08:00', '17:00'],
  },
];

// Resúmenes SHA-256 de las contraseñas de prueba: Laura2026* y Carlos2026*
export const USUARIOS_INICIALES = [
  { id: 'u-laura', nombre: 'Laura Martínez', correo: 'laura@petcare.com', telefono: '3001234567', rol: 'propietario',
    clave: '9937f4579a96101e7ce0d16dc0f94b4ec1ac355c3e05c1d760e2902f3c2ede81' },
  { id: 'u-carlos', nombre: 'Dr. Carlos Gómez', correo: 'carlos@petcare.com', telefono: '3109876543', rol: 'proveedor', proveedorId: 'vetvida',
    clave: '7fadbb52f6852d5c35ca262a7a08df9eef121d41bcf702e52b75cca65b5f357b' },
];

export const MASCOTAS_INICIALES = [
  { id: 'm-lucas', duenoId: 'u-laura', nombre: 'Lucas', especie: 'Perro', raza: 'Mestizo', edad: 3 },
];
