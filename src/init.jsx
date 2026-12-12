import App from './App.jsx'

export default async function init(socket) {
  return <App socket={socket} />
}
