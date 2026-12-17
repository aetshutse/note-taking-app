import assert from "node:assert/strict"
import { createServer } from "node:http"
import { after, before, describe, it } from "node:test"
import handler from "../api/index.js"

describe("Vercel serverless API handler", () => {
  let server
  let baseUrl

  before(async () => {
    server = createServer((request, response) => handler(request, response))
    await new Promise((resolve, reject) => {
      server.once("listening", resolve)
      server.once("error", reject)
      server.listen(0, "127.0.0.1")
    })
    baseUrl = `http://127.0.0.1:${server.address().port}`
  })

  after(async () => {
    const closed = new Promise((resolve, reject) => {
      server.close(error => (error ? reject(error) : resolve()))
    })
    server.closeAllConnections()
    await closed
  })

  it("serves /api/health through the default serverless export", async () => {
    const response = await fetch(`${baseUrl}/api/health`)

    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { status: "ok" })
  })

  it("normalizes stripped rewrite paths such as /health", async () => {
    const response = await fetch(`${baseUrl}/health`)

    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { status: "ok" })
  })

  it("returns JSON 404 for unknown /api paths", async () => {
    const response = await fetch(`${baseUrl}/api/unknown`)

    assert.equal(response.status, 404)
    assert.deepEqual(await response.json(), {
      error: "API endpoint not found.",
    })
  })
})
