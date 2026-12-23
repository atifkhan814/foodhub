# React + Vite

## Backend URL

The frontend reads `VITE_API_BASE_URL` when Vite builds the app. It defaults to
`http://localhost:8000` for local development. The Dockerfile defaults it to
`http://localhost:8001` for browser access to the mapped backend container port;
override it at build time with `--build-arg VITE_API_BASE_URL=<backend-url>` when
needed. Set `VITE_API_BASE_URL` in the Vercel project build environment to the
backend URL used by that deployment.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
