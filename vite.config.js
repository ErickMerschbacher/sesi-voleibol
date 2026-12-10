import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {handleMatchesRequest} from './server/matches.js'
import {handleWomensTeamRequest} from './server/womensTeam.js'
import {handleWomensMatchesRequest} from './server/womensMatches.js'

function matchesApiPlugin() {
  const middleware = (request, response, next) => {
    Promise.all([
      handleMatchesRequest(request, response),
      handleWomensTeamRequest(request, response),
      handleWomensMatchesRequest(request, response),
    ]).then(([matchesHandled, womensTeamHandled, womensMatchesHandled]) => {
      if (!matchesHandled && !womensTeamHandled && !womensMatchesHandled) next()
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
