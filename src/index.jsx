import { init as initSentry, reactErrorHandler } from '@sentry/react'
import { createRoot } from 'react-dom/client'
import { io } from 'socket.io-client'
import init from './init.jsx'

const dsn = import.meta.env.VITE_SENTRY_DSN
let errorHandlers
if (dsn) {
  initSentry({ dsn, environment: import.meta.env.MODE })
  errorHandlers = {
    onUncaughtError: reactErrorHandler(),
    onCaughtError: reactErrorHandler(),
    onRecoverableError: reactErrorHandler(),
  }
}

const socket = io()
const app = await init(socket)
createRoot(document.getElementById('root'), errorHandlers).render(app)
