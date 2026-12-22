import type { Config } from "@netlify/functions"
import { refresh } from "../lib/refresh.mts"

export default async () => {
  try { const d = await refresh(); console.log("refreshed", d.shows.length, "shows") }
  catch (e) { console.error("refresh failed, keeping last saved schedule:", e) }
}

// Every hour on the hour (cron runs in UTC; Dhaka is UTC+6, so it is also on the hour there)
export const config: Config = { schedule: "0 * * * *" }
