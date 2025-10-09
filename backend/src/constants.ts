// FIX: Define types for Vite's `import.meta.env` to address issues where
// TypeScript cannot find the `vite/client` type definitions. These interfaces
// are declared globally because this file is not a module (it has no imports/exports).
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
