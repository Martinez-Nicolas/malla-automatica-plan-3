# Malla automática · Plan 3

Aplicación web local para explorar la malla de Ingeniería Civil en Informática, registrar el avance académico y planificar futuros semestres.

## Funciones actuales

- Malla interactiva con los 60 ramos registrados.
- Visualización de requisitos anteriores y ramos posteriores.
- Estados pendiente, cursando y aprobado.
- Validación automática de prerrequisitos y requisitos globales.
- Excepciones autorizadas para cursar un ramo bloqueado.
- Planificación por semestre.
- Persistencia local con IndexedDB.
- Historial para deshacer y rehacer cambios.

## Ejecutar localmente

Requiere Node.js 22 o superior.

```bash
npm install
npm run dev
```

La terminal mostrará la dirección local para abrir la aplicación en el navegador.

## Probar en el celular

Conecta el computador y el celular a la misma Wi‑Fi. En el computador ejecuta `npm run dev:movil` y abre en el celular la dirección **Network** que imprime Vite. Usa la IP de la interfaz Wi‑Fi. Si la conexión falla, comprueba que el firewall permite el puerto indicado en la red privada y que la red permite comunicación entre dispositivos.

En la malla, toca **Selección múltiple** y luego los ramos. Toca un ramo seleccionado para quitarlo del grupo. En escritorio también sirve Shift + clic. El panel de edición corresponde al último ramo seleccionado.

## Publicar y activar cuentas

1. Para usar cuentas, crea o elige un proyecto de Supabase y ejecuta una vez [la migración](supabase/migrations/001_academic_plans.sql) en su editor SQL. La tabla guarda una fila por usuario y aplica permisos por fila.
2. Habilita Email en Authentication. En URL Configuration, configura el Site URL y la lista de redirecciones con la dirección completa de la app, incluida la ruta `/malla-automatica-plan-3/`. Configura el envío de correo para tus usuarios y comprueba la entrega de enlaces. [Guía de Supabase](https://supabase.com/docs/guides/auth/auth-email-passwordless).
3. En GitHub → Settings → Secrets and variables → Actions → **Variables**, agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` con la URL y la clave **publicable** del proyecto. Para desarrollo local usa esas mismas variables en `.env.local` y reinicia Vite. Las variables VITE se incluyen en la web pública; usa únicamente la clave publicable.
4. En Settings → Pages, elige **GitHub Actions**. Sube el commit a main o vuelve a ejecutar el workflow tras cambiar las variables. Cuando termine, abre el enlace del despliegue desde el celular. Con las variables vacías se publica la versión con almacenamiento local.
5. Para trasladar tu avance, exporta un respaldo en tu navegador habitual, inicia sesión en la versión publicada e importa el archivo en tu cuenta. En el celular abre la misma web, solicita el enlace con el mismo correo y ábrelo en ese navegador. La cuenta comprueba cambios cada diez segundos y al volver a la pestaña. **Cerrar sesión** vuelve al plan local de ese navegador.

Las reglas de elección de mención y el requisito global de Trabajo de Título siguen pendientes de confirmación académica para el Plan 3.

## Comprobaciones del proyecto

```bash
npm test
npm run typecheck
npm run build
```

La estructura técnica está documentada en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Los antecedentes curriculares originales permanecen en la carpeta [semestres](semestres/).
