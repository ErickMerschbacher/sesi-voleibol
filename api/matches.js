import {handleMatchesRequest} from '../server/matches.js'

export default async function handler(request, response) {
  const handled = await handleMatchesRequest(request, response)
  if (!handled) {
    response.statusCode = 404
    response.end(JSON.stringify({error:'Rota não encontrada.'}))
  }
}
