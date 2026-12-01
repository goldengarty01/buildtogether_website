// Vercel function. All logic lives in server/careers.js, shared with local dev.
import { handleCareers } from '../../../../server/careers.js'

export function GET(request) {
  return handleCareers(request, process.env)
}

export function POST(request) {
  return handleCareers(request, process.env)
}
