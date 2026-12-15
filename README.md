# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

### Configurar Supabase

1. Crea un proyecto en Supabase y copia su **Project URL** desde `Project Settings > API`.
2. Crea un archivo `.env` en la raíz a partir de `.env.example` y reemplaza el valor:

   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA
   ```

3. Vincula el proyecto con `npx supabase link --project-ref TU_PROJECT_REF`.
4. Aplica las migraciones con `npx supabase db push --remote`. Los archivos están en `supabase/migrations/`.
5. Publica `supabase/functions/attendees` como Edge Function `attendees`.
6. Reinicia Expo después de crear o cambiar `.env`:

   ```bash
   npx expo start -c
   ```

### Crear cuentas de patrocinadores

1. Aplica las migraciones pendientes con `npx supabase db push --remote`, incluyendo `20261214000000_add_sponsor_accounts.sql` y `20261215010000_enable_sponsor_self_signup.sql`.
2. Despliega nuevamente la función con `npx supabase functions deploy attendees --no-verify-jwt`.
3. Inicia sesión en la app con una cuenta cuyo perfil tenga `role = 'admin'`.
4. En **Mi perfil > Gestionar patrocinadores**, crea primero las empresas autorizadas.
5. El patrocinador elige su empresa en **Acceso para patrocinadores > Crear cuenta**, registra su correo y contraseña e inicia sesión.
6. La confirmación por correo depende de la configuración de autenticación de Supabase. Configúrala para exigir la verificación de correo antes del inicio de sesión.

El registro no tiene aprobación ni código: cualquier persona puede crear una cuenta para una empresa ya registrada. Los patrocinadores solo consultan los contactos escaneados desde su propia cuenta; para evitar suplantaciones, limita las empresas de la lista a patrocinadores autorizados y exige verificación de correo.

Solo las claves públicas `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY` deben estar en la aplicación móvil. La `SUPABASE_SERVICE_ROLE_KEY` debe permanecer únicamente en los secretos de la Edge Function; nunca la agregues al `.env` de Expo ni al código de la app.

### Configurar envío de credenciales por correo

El backend envía el QR adjunto al correo del asistente mediante Resend. Para habilitarlo:

1. Crea una cuenta en [Resend](https://resend.com/) y verifica un dominio propio en **Domains**.
2. En [API Keys](https://resend.com/api-keys), crea una clave con permiso de envío y copia el valor; Resend no permite volver a consultarlo después.
3. En Supabase, abre [Edge Function Secrets](https://supabase.com/dashboard/project/dofpzzpqdmswbipexzwk/functions/secrets) y agrega:
   - **Key:** `RESEND_API_KEY`
   - **Value:** la clave copiada de Resend.
4. Agrega también el remitente con el dominio verificado:
   - **Key:** `EMAIL_FROM`
   - **Value:** `Congreso Veterinario Felino <qr@tu-dominio-verificado.com>`
5. Guarda los secretos y realiza un registro de prueba con un correo al que puedas acceder. La pantalla de credencial indicará si el correo se envió.

No pegues la clave en el código, en el `.env` de Expo ni en Git. La función devuelve `email_sent: false` si falta la clave o Resend rechaza el envío. El secreto se aplica directamente a las Edge Functions; no hace falta volver a desplegarlas.

### Publicar grabaciones privadas

Las grabaciones se muestran solo después de iniciar sesión. Los videos deben almacenarse en el bucket privado `recordings`; la app solicita al backend una URL firmada temporal (6 horas) para reproducir cada video. No subas videos a un bucket público ni pongas enlaces permanentes en la app.

1. Aplica la migración `20261130000000_create_protected_recordings.sql` con `npx supabase db push --remote`.
2. Despliega la función actualizada con `npx supabase functions deploy attendees --no-verify-jwt`.
3. En Supabase **Storage**, abre el bucket privado `recordings` y carga cada archivo de video (MP4 recomendado). Conserva su ruta dentro del bucket.
4. En **SQL Editor**, crea una fila por video publicado. Sustituye los valores de ejemplo por datos reales y la ruta exacta del archivo:

   ```sql
   insert into public.recordings (title, description, speaker, recorded_at, storage_path, published)
   values (
     'Título de la conferencia',
     'Descripción breve',
     'Nombre del ponente',
     '2027-02-25',
     'dia-1/sala-1/conferencia.mp4',
     true
   );
   ```

5. Inicia sesión en la app y abre **Grabaciones**. Solo filas con `published = true` aparecen en el catálogo.

Las URL firmadas son temporales y pueden compartirse mientras estén vigentes; esto no es DRM ni evita la grabación de pantalla. No hay videos reales cargados en el proyecto todavía: la biblioteca permanecerá vacía hasta que la organización suba los archivos y publique sus metadatos.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
