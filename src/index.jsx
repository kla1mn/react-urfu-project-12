import { createRoot } from 'react-dom/client'
import { io } from 'socket.io-client'
import init from './init.jsx'

const socket = io()
const app = await init(socket)
createRoot(document.getElementById('root')).render(app)
