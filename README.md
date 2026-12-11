# PetCare · MVP de reserva de servicios para mascotas

Producto mínimo viable del proyecto **PetCare** (Análisis y Diseño de Sistemas, Corporación Universitaria Iberoamericana). Conecta a propietarios de mascotas con proveedores de servicios (veterinarias, peluquerías, vacunación y paseos) y permite **solicitar citas y gestionar su estado**.

> **Datos simulados:** los proveedores, usuarios, mascotas y citas iniciales son ficticios y se usan solo con fines académicos.

- **Versión publicada:** https://penarandapedro4-ctrl.github.io/petcare-mvp/
- **Prototipo en Figma:** https://www.figma.com/proto/6EtIaZXMALkSzGfDfmsnbV/Untitled?node-id=2-3148&p=f&t=GLqsCUideDtQQ0DO-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=2%3A3148

## Cuentas de prueba

| Rol | Correo | Contraseña |
|-----|--------|------------|
| Propietaria | laura@petcare.com | Laura2026* |
| Proveedor (Clínica VetVida) | carlos@petcare.com | Carlos2026* |

## Funcionalidades del MVP

| Historia | Funcionalidad | Requisito |
|----------|---------------|-----------|
| HU-01 | Registro e inicio de sesión diferenciado por rol | RF-01, RNF-02 |
| HU-02 | Perfil de las mascotas del propietario | RF-02 |
| HU-03 | Catálogo de proveedores con filtros por categoría, búsqueda y orden | RF-03, RNF-01 |
| HU-04 | Solicitud de cita con calendario y horarios disponibles | RF-04 |
| HU-05 | Gestión de solicitudes por el proveedor (aceptar o rechazar) | RF-04 |

## Tecnologías

HTML5, CSS3 y JavaScript (módulos ES) sin dependencias. Los datos se guardan en el `localStorage` del navegador y las contraseñas se almacenan como resumen SHA-256.

## Ejecutar en local

Por usar módulos de JavaScript, la página debe abrirse desde un servidor local (por ejemplo, la extensión *Live Server* de Visual Studio Code). Las pruebas requieren Node.js 20 o superior:

```bash
npm test
```

## Estructura

```
index.html          Página principal
css/estilos.css     Guía de estilos aplicada (verde #00A86B, azul #1B2A4A, Inter)
js/app.js           Pantallas, navegación con control de acceso y eventos
js/auth.js          HU-01 · Registro e inicio de sesión
js/mascotas.js      HU-02 · Perfil de mascotas
js/catalogo.js      HU-03 · Catálogo y filtros
js/citas.js         HU-04 y HU-05 · Solicitudes de cita y sus estados
js/datos.js         Datos simulados
js/almacen.js       Persistencia y resumen SHA-256
tests/              Pruebas automatizadas
docs/               Historias de usuario, backlog y retrospectivas
```

Autor: Pedro Alonso Peñaranda Duran
