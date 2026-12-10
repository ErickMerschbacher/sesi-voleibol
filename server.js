import {createServer} from 'node:http'
import {readFile, stat} from 'node:fs/promises'
import {extname, resolve, sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {handleMatchesRequest} from './server/matches.js'
import {handleWomensTeamRequest} from './server/womensTeam.js'
import {handleWomensMatchesRequest} from './server/womensMatches.js'

const root = resolve(fileURLToPath(new URL('./dist', import.meta.url)))
const port = Number(process.env.PORT || 4174)
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
}

const server = createServer(async (request, response) => {
  if (await handleMatchesRequest(request, response)) return
  if (await handleWomensTeamRequest(request, response)) return
  if (await handleWomensMatchesRequest(request, response)) return

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.statusCode = 405
    response.setHeader('Allow', 'GET, HEAD')
    response.end()
    return
  }

  let pathname
  try {
    pathname = decodeURIComponent(new URL(request.url || '/', 'http://localhost').pathname)
  } catch {
    response.statusCode = 400
    response.end('Solicitação inválida.')
    return
  }

  let filePath = resolve(root, `.${pathname}`)
  if (filePath !== root && !filePath.startsWith(`${root}${sep}`)) {
    response.statusCode = 403
    response.end('Acesso negado.')
    return
  }

  try {
    if ((await stat(filePath)).isDirectory()) filePath = resolve(filePath, 'index.html')
  } catch {
    if (extname(pathname)) {
      response.statusCode = 404
      response.end('Arquivo não encontrado.')
      return
    }
    filePath = resolve(root, 'index.html')
  }

  try {
    const content = await readFile(filePath)
    response.setHeader('Content-Type', contentTypes[extname(filePath)] || 'application/octet-stream')
    response.setHeader('X-Content-Type-Options', 'nosniff')
    response.end(request.method === 'HEAD' ? undefined : content)
  } catch (error) {
    console.error('Não foi possível servir o arquivo solicitado.', error)
    response.statusCode = 404
    response.end('Arquivo não encontrado.')
  }
})

server.listen(port, '0.0.0.0', () => {
  console.log(`SESI Voleibol disponível na porta ${port}.`)
})
