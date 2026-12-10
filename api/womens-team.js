import {handleWomensTeamRequest} from '../server/womensTeam.js'

export default async function handler(request, response) {
  const handled = await handleWomensTeamRequest(request, response)
  if (!handled) {
    response.statusCode = 404
    response.end(JSON.stringify({error:'Rota não encontrada.'}))
  }
}
