// Vercel function for POST /api/enquiry. Logic: server/enquiry.js (shared with local dev).
import { handleEnquiry } from '../server/enquiry.js'

export function POST(request) {
  return handleEnquiry(request, process.env)
}
