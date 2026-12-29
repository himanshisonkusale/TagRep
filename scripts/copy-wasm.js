// The camera library's engine files are copied from node_modules so the app serves them itself.
import { copyFileSync, mkdirSync } from 'node:fs'

mkdirSync('public/mediapipe/wasm', { recursive: true })
for (const file of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) {
  copyFileSync(`node_modules/@mediapipe/tasks-vision/wasm/${file}`, `public/mediapipe/wasm/${file}`)
}
