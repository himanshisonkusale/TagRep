import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// In the published app the browser may only talk to this site. This also stops the camera
// library from sending its usage metrics anywhere.
const rules = [
  "default-src 'self'", "script-src 'self' 'wasm-unsafe-eval'", "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", "font-src 'self' data:", "media-src 'self' blob:", "connect-src 'self' blob: data:",
  "object-src 'none'", "base-uri 'none'", "form-action 'none'",
].join('; ')

const lockDown = {
  name: 'lock-down',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: rules }, injectTo: 'head-prepend' },
    { tag: 'meta', attrs: { name: 'referrer', content: 'no-referrer' }, injectTo: 'head' },
  ],
}

// base './' lets the same build work on any host.
export default defineConfig({ base: './', plugins: [react(), lockDown] })
