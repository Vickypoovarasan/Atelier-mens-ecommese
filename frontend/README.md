# Atelier Angular Frontend

Angular replacement for the existing static storefront. The Spring Boot backend stays on port `9090`; Angular runs on `4200` and proxies `/api` to the backend.

## Run

```powershell
cd frontend
npm install
npm start
```

Open `http://localhost:4200`.

## Notes

- Existing Spring Boot API paths are unchanged.
- Existing static files under `src/main/resources/static` are untouched.
- Cart and access token storage still use browser storage for compatibility with the original frontend.
