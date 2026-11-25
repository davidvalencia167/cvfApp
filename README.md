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

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
