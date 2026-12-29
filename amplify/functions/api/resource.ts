import { defineFunction } from '@aws-amplify/backend'

export const api = defineFunction({ name: 'tagrep-api', entry: './handler.ts', timeoutSeconds: 10, runtime: 22 })
