import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

export const API = 'http://localhost:3000'

export const skills = [
  { code: 'art', name: 'Arte' },
  { code: 'audio', name: 'Áudio' },
  { code: 'code', name: 'Programação' },
  { code: 'game_design', name: 'Game design' },
  { code: 'writing', name: 'Escrita' },
]

export const server = setupServer(http.get(`${API}/skills`, () => HttpResponse.json({ skills })))

export { http, HttpResponse }
