## Sesiones del panel

Antes de iniciar la web, configurá `PANEL_SESSION_KEY` en el entorno del servidor. En desarrollo puede guardarse en `.env.local`, excluido de Git. Generá una clave de 32 bytes en Base64 por entorno con este comando.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

Conservá la misma clave en todas las instancias de la web y entre despliegues. Cambiarla invalida las sesiones abiertas. No la expongás en variables públicas. En producción se necesita HTTPS para la cookie segura.

El panel renueva el acceso de Strapi un minuto antes del vencimiento. Sin «Recordarme» avisa tras 28 minutos de inactividad y cierra a los 30. Con «Recordarme» la sesión persiste hasta 14 días desde el inicio de sesión, incluso al cerrar el navegador. Cerrar sesión revoca la renovación del dispositivo actual.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
