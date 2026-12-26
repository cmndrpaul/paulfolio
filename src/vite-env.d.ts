/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Replaces the Web3Forms access key of the contact forms. Optional: see src/lib/contact.ts. */
  readonly VITE_WEB3FORMS_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
