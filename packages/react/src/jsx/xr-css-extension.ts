declare global {
  interface CSSStyleDeclaration {
    spatial?: 'page' | 'portal'
    '--xr-background-material'?: string
    '--xr-back'?: number | string
    insetBack?: number | string
    '--xr-depth'?: number | string
    depth?: number | string
    '--xr-z-index'?: number | string
    enableXr?: boolean
  }
}

export {}
