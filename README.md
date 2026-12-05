# 🎉 EventFlow AI — Admin Panel (Web)

> **Plataforma web de gestión logística para eventos de alta gama.**  
> Panel de administración en Next.js para complementar la app móvil de EventFlow AI.

---

## 📋 Tabla de Contenidos

1. [Sobre el Proyecto](#-sobre-el-proyecto)
2. [Stack Tecnológico](#-stack-tecnológico)
3. [Sistema de Diseño](#-sistema-de-diseño)
4. [Arquitectura del Proyecto](#-arquitectura-del-proyecto)
5. [Progreso y Roadmap](#️-progreso-y-roadmap)
6. [Instalación y Configuración](#-instalación-y-configuración)
7. [Despliegue](#-despliegue)
8. [Licencia](#-licencia)

---

## 🎯 Sobre el Proyecto

**EventFlow AI Admin** es la interfaz web para el administrador de eventos. Permite gestionar eventos y salones, invitados, inventario físico y su liquidación de garantía, usuarios (organizadores y staff) y reportes, conectándose al mismo backend de Firebase (Firestore + Auth) que usa la app móvil del personal de campo.

El acceso está controlado por un modelo de cuatro roles —`admin`, `organizador`, `staff` y `pendiente`— evaluado del lado del servidor por las reglas de seguridad de Cloud Firestore (`firestore.rules`, en el repositorio de la app móvil, que comparte el mismo proyecto de Firebase). Este panel web es exclusivo del rol `admin`.

---

## 🛠 Stack Tecnológico

- **Framework:** Next.js 16 (App Router + Turbopack), exportado como sitio estático (`output: "export"`).
- **Lenguaje:** TypeScript + React 19.
- **Backend:** Firebase (Firestore + Authentication), compartido con la app móvil.
- **Formularios y validación:** `react-hook-form` + `zod`.
- **Mapas:** `leaflet` / `react-leaflet` (ubicación de salones).
- **Códigos QR:** `qrcode` (generación) — un código por tipo de ítem de inventario, no por unidad física.
- **PDF:** `jspdf` (pases de invitados, hojas de QR para imprimir).
- **Animaciones:** `framer-motion`.
- **Iconografía:** `lucide-react`.

---

## 🎨 Sistema de Diseño

Misma paleta que la app móvil, definida en `src/app/globals.css`:

| Color | Hex | Uso |
|-------|-----|-----|
| **Azul Noche** | `#1B2A3D` | Fondo principal |
| **Porcelana** | `#FBF9F4` | Texto e iconos sobre fondo oscuro |
| **Bronce** | `#B8863E` | Acentos, botones primarios |
| **Verde Salvia** | `#3E7A5C` | Estados de éxito |
| **Ladrillo** | `#A63D40` | Alertas y errores |

- **Tipografía:** `Fraunces` (serif, títulos) e `Inter` (sans, cuerpo).
- **Efecto vidrio:** utilidad `glass` (fondo translúcido con reflejo diagonal), reservada para una o dos superficies por pantalla para no afectar el rendimiento.

---

## 🏗 Arquitectura del Proyecto

Organizado por *feature* (no por tipo de archivo): cada carpeta de `src/features/` trae sus propios componentes, hooks, servicios de Firestore y tipos.

```
src/
├── app/
│   ├── (auth)/              # Login y registro
│   └── (dashboard)/
│       └── dashboard/
│           ├── page.tsx         # Inicio (KPIs y próximos eventos)
│           ├── events/          # Mis eventos
│           ├── guests/          # Invitados por evento
│           ├── inventory/       # Stock, inventario por evento, QR y liquidación de garantía
│           ├── venues/          # Salones recurrentes
│           ├── staff/           # Gestión de usuarios (organizador/staff)
│           ├── reports/         # Reportes con exportación CSV
│           ├── ai-seating/      # Distribución IA (placeholder, no implementada en el panel web)
│           └── settings/        # Perfil y seguridad de la cuenta
├── features/
│   ├── auth/                # Autenticación, perfiles y roles
│   ├── events/               # Eventos y salones asociados
│   ├── guests/                # Invitados: CRUD, importación agrupada por texto, pases QR
│   ├── inventory/            # Stock, ítems por evento, QR por tipo de ítem, mesas de distribución, liquidación de daños
│   ├── users/                 # Alta y asignación de organizadores/staff
│   ├── venues/                # Salones del administrador
│   └── reports/               # Agregaciones para los reportes
└── shared/
    ├── components/ui/        # Design system (Button, Modal, DataTable, KpiCard, etc.)
    └── lib/                   # Firebase, confirmaciones, utilidades
```

---

## 🗺️ Progreso y Roadmap

*Actualizado al 5 de diciembre de 2026.*

**Completado:**

- [x] Autenticación y modelo de roles (`admin` dueño del sistema; crea y gestiona `organizador`/`staff`).
- [x] CRUD de eventos, con salón, aforo y configuración de montaje y garantía.
- [x] Gestión de salones recurrentes (medidas, aforo, tipo de montaje por defecto).
- [x] Invitados por evento: alta individual, edición, pases QR, exportación a PDF.
- [x] Importación de invitados desde texto pegado, con reconocimiento de nombre/teléfono en cualquier orden y agrupación por familia/amigos mediante encabezados (`Familia García:`).
- [x] Stock general de inventario y cálculo automático de lo que necesita cada evento (`event_items`), comparado contra el stock disponible.
- [x] Código QR por tipo de ítem de inventario (no por unidad física), con impresión de varias copias.
- [x] Generación automática de las mesas de un evento (`seating_tables`) a partir de las mesas y sillas que tiene asignadas, repartiendo la capacidad entre ellas — alimenta la distribución de la app móvil.
- [x] Liquidación de garantía: registro de daños/pérdidas de un evento y cálculo del monto a devolver o cobrar.
- [x] Gestión de usuarios: alta con o sin correo, credenciales imprimibles, asignación a eventos, activar/desactivar.
- [x] Reportes de asistencia, mesas, inventario y equipo, con exportación a CSV.

**Pendiente:**

- [ ] **Distribución IA en el panel web:** la pantalla `ai-seating` sigue siendo un placeholder ("Coming Soon"); la distribución real solo se genera y aprueba desde la app móvil.
- [ ] **Indicador de cierre de inventario:** el panel no muestra todavía si el inventario de un evento ya fue cerrado desde la app móvil (campo `inventoryClosed` de `events`).
- [ ] **Paginación de listas largas** (invitados, inventario) para eventos con cientos de registros.

---

## ⚙️ Instalación y Configuración

1. **Clonar e instalar dependencias:**
   ```bash
   git clone https://github.com/ANTONIO30-09/EVENTFLOW-AI-APPWEB.git
   cd eventflow-admin
   npm install
   ```

2. **Configurar Firebase:** este panel usa el **mismo proyecto de Firebase** que la app móvil (Firestore + Auth). Copia las credenciales web del proyecto a `.env.local` (ver `src/shared/lib/firebase.ts` para las variables esperadas).

3. **Ejecutar en desarrollo:**
   ```bash
   npm run dev
   ```

---

## 🌐 Despliegue

Next.js exporta un sitio estático (`npm run build`, salida en `out/`) publicado en Firebase Hosting bajo el target `admin-web`:

```bash
npm run build
firebase deploy --only hosting:admin-web
```

Las reglas de seguridad de Firestore (`firestore.rules`) se administran y despliegan desde el repositorio de la app móvil, ya que ambos comparten el mismo proyecto de Firebase:

```bash
firebase deploy --only firestore:rules
```

---

## 📄 Licencia

Proyecto desarrollado para la Universidad Privada Franz Tamayo (Unifranz) - Cochabamba, Bolivia.
