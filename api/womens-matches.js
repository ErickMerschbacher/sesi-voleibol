import {handleWomensMatchesRequest} from '../server/womensMatches.js'

export default async function handler(request, response) {
  const handled = await handleWomensMatchesRequest(request, response)
  if (!handled) {
    response.statusCode = 404
    response.end(JSON.stringify({error:'Rota não encontrada.'}))
  }
}
