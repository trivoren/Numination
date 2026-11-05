# Desarrollo local de Numination integrado

## Arranque en Termux / Linux

Ejecuta todo desde la raíz del proyecto (la carpeta que contiene este `package.json`):

```bash
cd ~/downloads/Numination-integrated
```

Instala dependencias una vez:

```bash
npm install
```

Abre dos sesiones de terminal. En la primera inicia el backend Express que escucha por defecto en el puerto 8080:

```bash
cd ~/downloads/Numination-integrated
npm run dev:api
```

En la segunda inicia Next.js:

```bash
cd ~/downloads/Numination-integrated
npm run dev
```

La interfaz estará en `http://localhost:3000`. Si Next intenta usar el puerto 3000 ocupado, indica el nuevo puerto y actualiza `NEXT_DEV_API_ORIGIN` solo si cambiaste el puerto del backend; por defecto la API local es `http://127.0.0.1:8080`.

No uses `npm dev run`: el comando correcto es `npm run dev`.

## Sobre errores `ECONNREFUSED 127.0.0.1:8080`

Ese error significa que Next.js está funcionando, pero el backend Express no está iniciado o no escucha en el puerto configurado. No es un error de autenticación de Supabase. Inicia `npm run dev:api` en otra terminal y revisa que indique que escucha en `8080`.

## Sobre avisos `Watchpack EACCES` y múltiples lockfiles

No ejecutes Next desde `~/downloads`. Entra primero en la carpeta del proyecto y ejecuta los comandos desde allí. `next.config.ts` fija además el tracing root al proyecto integrado. No borres el `package-lock.json` de tu carpeta `~/downloads`: puede pertenecer a otro proyecto.

## Auditoría npm

Ejecuta `npm audit` con conexión al registro npm. Si el registro no resuelve (`EAI_AGAIN`), la auditoría no pudo consultar vulnerabilidades y no se debe interpretar como una auditoría limpia. Evita `npm audit fix --force`: puede introducir actualizaciones incompatibles. Revisa los avisos con `npm audit` cuando haya conexión y aplica actualizaciones compatibles de forma controlada.
