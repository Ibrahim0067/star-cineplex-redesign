import { getStore } from "@netlify/blobs"
import { build } from "./build.mjs"

const getJson = async (u: string) => { const r = await fetch(u, { headers: { accept: "application/json" } }); if (!r.ok) throw new Error(r.status + " " + u); return r.json() }

export async function refresh() {
  const store = getStore("cinema")
  const prev = (await store.get("latest", { type: "json" })) as any
  const data = await build(getJson, (prev && prev.maps) || {})
  // only saved after a successful build, so a failed refresh keeps the last good schedule
  await store.setJSON("latest", data)
  return data
}
