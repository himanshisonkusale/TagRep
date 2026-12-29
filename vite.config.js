import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync, readFileSync } from 'node:fs'

// The one other address the app may talk to: its own backend, written here by the Amplify build.
const apiUrl = process.env.VITE_API_URL || (existsSync('amplify_outputs.json') ? JSON.parse(readFileSync('amplify_outputs.json')).custom?.apiUrl : '')

// In the published app the browser may only talk to this site. This also stops the camera
// library from sending its usage metrics anywhere.
const rules = [
  "default-src 'self'", "script-src 'self' 'wasm-unsafe-eval'", "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", "font-src 'self' data:", "media-src 'self' blob:", `connect-src 'self' blob: data: ${apiUrl ? new URL(apiUrl).origin : ''}`,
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
