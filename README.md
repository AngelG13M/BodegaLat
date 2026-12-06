# 📦 BodegaLat

App web (para celular y PC) para registrar la **producción** (etiquetado) y el **despacho** de productos, y descargar reportes en Excel.

- Producción: tareas pendientes con avance parcial, registros finalizados por día.
- Despacho: registros por día con total.
- Reportes: Excel de producción y de despacho por rango de fechas.
- Configuración: responsables, productos y PIN.
- Acceso con PIN de 4 dígitos (inicial: **1234**).
- Se puede instalar en el celular como app (PWA).

**Tecnología:** Next.js 15 + TypeScript + Tailwind CSS + Firebase Firestore. Excel con `xlsx-js-style` (SheetJS con estilos).

---

## 1. Requisitos

- [Node.js](https://nodejs.org) 18.18 o superior (recomendado: versión LTS).
- Una cuenta de Google para usar Firebase (el plan gratuito "Spark" alcanza).

---

## 2. Crear el proyecto en Firebase

1. Entra a <https://console.firebase.google.com> y pulsa **Agregar proyecto**.
2. Ponle un nombre (por ejemplo `bodegalat`). Google Analytics no es necesario.
3. Espera a que se cree y entra al proyecto.

### 2.1 Activar Firestore

1. En el menú izquierdo: **Compilación → Firestore Database → Crear base de datos**.
2. Ubicación: elige una cercana, por ejemplo `southamerica-east1 (São Paulo)` o `us-east1`.
   > ⚠️ La ubicación no se puede cambiar después.
3. Elige **Iniciar en modo de producción** y pulsa **Crear**.

### 2.2 Activar el acceso anónimo

La app inicia una sesión anónima e invisible para que las reglas de seguridad solo permitan acceso desde la app.

1. Menú izquierdo: **Compilación → Authentication → Comenzar**.
2. Pestaña **Método de acceso** → **Anónimo** → actívalo → **Guardar**.

### 2.3 Publicar las reglas de seguridad

1. Ve a **Firestore Database → Reglas**.
2. Borra lo que haya, copia **todo** el contenido del archivo [`firestore.rules`](./firestore.rules) de este proyecto y pégalo.
3. Pulsa **Publicar**.

> Alternativa con la terminal: `npm i -g firebase-tools`, luego `firebase login`, después `firebase use --add` y por último `firebase deploy --only firestore:rules`.

### 2.4 Obtener las claves de la app web

1. Pulsa el engranaje ⚙️ → **Configuración del proyecto**.
2. En **Tus apps**, pulsa el icono **`</>`** (Web). Ponle un nombre (por ejemplo `bodegalat-web`). No marques Hosting.
3. Verás un bloque `firebaseConfig` como este:

   ```js
   const firebaseConfig = {
     apiKey: "AIza...",
     authDomain: "bodegalat.firebaseapp.com",
     projectId: "bodegalat",
     storageBucket: "bodegalat.appspot.com",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:abc123"
   };
   ```

   Déjalo a la mano para el siguiente paso.

---

## 3. Configurar las variables

1. En la carpeta del proyecto, copia `.env.example` y renómbralo como **`.env.local`**.
2. Completa cada valor con los datos de `firebaseConfig`:

   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=bodegalat.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=bodegalat
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=bodegalat.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1234567890
   NEXT_PUBLIC_FIREBASE_APP_ID=1:1234567890:web:abc123
   ```

---

## 4. Correr en tu computadora

```bash
npm install
npm run dev
```

Abre <http://localhost:3000> e ingresa el PIN **1234**.

La primera vez que se abre, la app carga sola la lista de productos (frascos y sachets, originales y muestras) y crea el PIN inicial.

**Primeros pasos recomendados:**
1. Menú → **Configuración → Responsables**: agrega a las personas que etiquetan.
2. Cambia el PIN en **Configuración → Cambiar PIN**.

**Probar desde el celular (misma red Wi-Fi):** ejecuta `npm run dev -- -H 0.0.0.0` y abre en el celular `http://IP-DE-TU-PC:3000` (la IP aparece con `ipconfig` en Windows). La instalación como app solo funciona con la versión publicada en https (paso 5).

---

## 5. Publicar en Vercel

1. Sube el proyecto a un repositorio de **GitHub**. El archivo `.env.local` no se sube porque ya está en `.gitignore`.
2. Entra a <https://vercel.com>, inicia sesión con GitHub y pulsa **Add New → Project**.
3. Elige el repositorio. Vercel detecta Next.js solo.
4. Abre **Environment Variables** y agrega las 6 variables `NEXT_PUBLIC_FIREBASE_...` con los mismos valores de tu `.env.local`.
5. Pulsa **Deploy**. En 1–2 minutos tendrás una URL como `https://bodegalat.vercel.app`.
6. En Firebase → **Authentication → Configuración → Dominios autorizados**, agrega el dominio de Vercel (por ejemplo `bodegalat.vercel.app`).

Cada vez que subas cambios a GitHub, Vercel publica la nueva versión automáticamente.

### Instalar en el celular

- **Android (Chrome):** abre la URL → menú ⋮ → **Instalar app** (o **Agregar a pantalla principal**).
- **iPhone (Safari):** abre la URL → botón **Compartir** → **Agregar a pantalla de inicio**.

---

## 6. Cómo funciona

### Producción
- **+ Nueva tarea**: Tipo → Producto (con buscador) → Lote (opcional) → Cantidad → Responsable.
- **Pendientes**: cada tarjeta muestra total, hecho, restante y barra de progreso.
  - **Registrar avance**: ingresa lo hecho (no puede superar lo restante). Se guarda como **finalizado con la fecha de hoy**. Si queda restante, la tarea sigue en Pendientes.
  - **Completar todo**: registra todo lo restante de una vez.
  - ✏️ Editar y 🗑️ eliminar. Al eliminar una tarea, sus avances ya registrados se conservan.
- **Finalizados**: agrupados por día (Hoy, Ayer, fechas) con total por día. Atajos de 7 o 30 días, o elige una fecha.
  - El botón ↩️ **anula** un registro hecho por error y devuelve la cantidad a su tarea.
- Filtros por responsable y tipo en ambas pestañas.

### Despacho
- **+ Nuevo despacho**: Tipo (Frasco/Sachet original) → Producto → Lote (opcional) → Cantidad. La fecha es la de hoy.
- Lista agrupada por día con total. Se puede editar o eliminar.

### Reportes
- Elige el rango (Desde/Hasta) o usa **Hoy / Esta semana / Este mes**.
- **Excel Producción**: Fecha, Tipo, Producto, Lote, Cantidad, Responsable.
- **Excel Despacho**: Fecha, Tipo, Producto, Lote, Cantidad.
- Solo incluye registros **finalizados**. Tiene encabezados en negrita y una fila de TOTAL.
- Nombre de archivo: `BodegaLat_Produccion_01122026-06122026.xlsx`.

### Fechas
Todas las fechas usan la hora de **Lima (America/Lima)** aunque el dispositivo tenga otra zona horaria, y se muestran como **dd/mm/aaaa**.

### PIN
- Se guarda cifrado (hash SHA-256) en Firestore, no en texto.
- Cada dispositivo recuerda el acceso hasta que se usa **Cerrar sesión** en el menú.
- Al cambiar el PIN, los demás dispositivos lo volverán a pedir.
- **¿Olvidaste el PIN?** En la consola de Firebase → Firestore → colección `config` → documento `app`, borra el **documento completo** y recarga la app. Se restablece a **1234**. Los productos no se duplican: si quieres recargar la lista inicial, borra también la colección `productos`.

---

## 7. Datos en Firestore

| Colección | Campos |
|---|---|
| `productos` | `tipo`, `nombre`, `activo` |
| `responsables` | `nombre`, `activo` |
| `tareas` | `tipo`, `producto`, `lote`, `cantidadTotal`, `cantidadHecha`, `responsable`, `estado` (`pendiente`/`finalizada`), `creadaEn`, `actualizadaEn` |
| `avances` | `tareaId`, `tipo`, `producto`, `lote`, `cantidad`, `responsable`, `fecha`, `dia` ← base del reporte de producción |
| `despachos` | `tipo`, `producto`, `lote`, `cantidad`, `fecha`, `dia` |
| `config/app` | `pinHash`, `seeded` |

`tipo` toma uno de estos valores: `frasco_original`, `frasco_muestra`, `sachet_original`, `sachet_muestra`.
`dia` es el día en Lima con formato `aaaa-mm-dd`. Se usa para filtrar y agrupar.

### Borrado automático (30 días)

Para ahorrar espacio, la app borra sola los registros **finalizados** con más de 30 días: avances de producción, despachos y tareas ya completadas. Las tareas **pendientes nunca se borran**. La limpieza corre al abrir la app (una vez al día por dispositivo), así que funciona en el plan gratis de Firebase. Descarga tus Excel antes si necesitas guardar algo más antiguo. Para cambiar los días, edita `DIAS_RETENCION` en `src/services/limpieza.ts`.

### Sobre la seguridad
No hay usuarios con contraseña: el PIN se valida en el dispositivo. Las reglas exigen la sesión anónima de la app y validan cada dato (tipos permitidos, cantidades enteras positivas, etc.). Eso protege contra accesos casuales y datos corruptos, pero no reemplaza un sistema de usuarios. No compartas la URL fuera del equipo.

---

## 8. Estructura del proyecto

```
src/
├─ app/                 Rutas (Next.js App Router)
│  ├─ pin/              Pantalla de PIN
│  └─ (app)/            Pantallas protegidas: produccion, despacho, reportes, configuracion
├─ components/
│  ├─ ui/               Botones, campos, modal, tarjetas, estados vacíos…
│  ├─ common/           Selector de tipo, buscador de productos, selector de días
│  ├─ layout/           Encabezado y menú lateral
│  ├─ produccion/  despacho/  config/  pin/
│  └─ providers/        Arranque/PIN, catálogo, diálogo de confirmación
├─ services/            Acceso a Firestore por colección
├─ hooks/               Suscripciones en tiempo real
├─ lib/                 Firebase, fechas (Lima), PIN, Excel, datos iniciales
└─ types/               Tipos TypeScript
firestore.rules         Reglas de seguridad
scripts/generate-icons.mjs   Regenera iconos (npm run icons)
```

## 9. Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Modo desarrollo en <http://localhost:3000> |
| `npm run build` | Compila para producción |
| `npm start` | Sirve la versión compilada |
| `npm run typecheck` | Revisa tipos TypeScript |
| `npm run icons` | Regenera favicon e iconos PWA desde `public/icons/*.svg` |
