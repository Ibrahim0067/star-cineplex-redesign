import type { Config } from "@netlify/functions"
import { getStore } from "@netlify/blobs"
import { refresh } from "../lib/refresh.mts"

export default async () => {
  let data = (await getStore("cinema").get("latest", { type: "json" })) as any
  if (!data) { try { data = await refresh() } catch (e) { return Response.json({ error: "Live schedule unavailable right now" }, { status: 503 }) } }
  return Response.json(data, { headers: { "cache-control": "public, max-age=300" } })
}

export const config: Config = { path: "/api/data" }
