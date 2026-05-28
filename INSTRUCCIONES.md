# AutoRecepción – Instrucciones de instalación en Android

## ¿Qué es esto?
Una Progressive Web App (PWA) que funciona como app nativa en Android.
Guarda los datos en el dispositivo y funciona SIN INTERNET después de la primera carga.

---

## OPCIÓN A – Instalar desde archivo local (recomendado para empresa)

### Paso 1: Alojar los archivos
Necesitas servir los archivos desde un servidor web local o en la nube.

**Opción gratuita con GitHub Pages:**
1. Crea una cuenta en github.com (si no tienes)
2. Crea un repositorio nuevo (ej. "taller-app")
3. Sube todos los archivos de esta carpeta
4. Ve a Settings → Pages → Branch: main → Save
5. Tu URL será: https://TU_USUARIO.github.io/taller-app/

**Opción local con PC en la misma red WiFi:**
1. Instala Node.js en tu PC
2. Abre terminal en la carpeta del proyecto
3. Ejecuta: npx serve .
4. Anota la IP que aparece (ej. http://192.168.1.100:3000)

### Paso 2: Instalar en Android
1. Abre Chrome en tu celular Android
2. Abre la URL de la app
3. Aparecerá un banner "Agregar a pantalla de inicio" → Toca "Instalar"
4. Si no aparece el banner: toca los 3 puntos ⋮ → "Agregar a pantalla de inicio"
5. ¡Listo! Aparece el ícono 🔧 en tu pantalla de inicio

---

## OPCIÓN B – Instalar desde USB/APK wrapper (sin internet)

Si necesitas un APK real para distribuir sin servidor:
1. Instala "WebAPK" o usa Android Studio con un WebView
2. Apunta al archivo index.html local

---

## Uso de la app
- Los registros se guardan automáticamente en el dispositivo
- Funciona sin internet (modo offline)
- Para exportar Excel necesitas conexión por primera vez
- Los datos persisten aunque cierres la app

---

## Archivos del proyecto
- index.html     → Página principal
- app.js         → Lógica de la aplicación
- manifest.json  → Configuración PWA
- sw.js          → Service Worker (modo offline)
- icons/         → Íconos de la app
