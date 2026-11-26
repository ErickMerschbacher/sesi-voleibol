import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {handleMatchesRequest} from './server/matches.js'

function matchesApiPlugin() {
  const middleware = (request, response, next) => {
    handleMatchesRequest(request, response).then(handled => {
      if (!handled) next()
    }).catch(next)
  }

  return {
    name: 'sesi-matches-api',
    configureServer(server) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware)
    },
  }
}

export default defineConfig({plugins:[react(), matchesApiPlugin()]})
