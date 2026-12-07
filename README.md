# Plateau Nurse Register

The React and Vite frontend for the Plateau State nurse registry and licence
verification platform. The Django API runs from the separate backend project.

## Local development

```bash
npm install
cp .env.example .env
npm run dev
```

By default, Vite proxies `/api/v1` to `http://127.0.0.1:8000`. Set
`VITE_BACKEND_ORIGIN` in `.env` to use a different local Django backend.
`VITE_API_BASE_URL` defaults to `/api/v1` for the production build.

## Validation

```bash
npm run lint
npm run build
```
