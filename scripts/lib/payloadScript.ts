/**
 * Charge `.env` en forçant override pour battre une éventuelle variable
 * d'environnement système (ex. `DATABASE_URL` Windows).
 */
import { config as loadEnv } from 'dotenv'
loadEnv({ path: '.env', override: true })

import { getPayload } from 'payload'

import config from '../../payload.config'

let cached: Awaited<ReturnType<typeof getPayload>> | null = null

export async function getScriptPayload() {
  if (!cached) {
    cached = await getPayload({ config })
  }
  return cached
}
