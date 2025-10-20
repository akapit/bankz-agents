/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ENV: string
  readonly VITE_RUN_WEBHOOK: string
  readonly VITE_STATUS_WEBHOOK: string
  readonly VITE_CANCEL_WEBHOOK: string
  readonly VITE_MOCK: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
