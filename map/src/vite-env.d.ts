/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly VITE_OSM_TILE_URL?: string
  readonly VITE_APP_MODE?: 'mock' | 'api' | string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
