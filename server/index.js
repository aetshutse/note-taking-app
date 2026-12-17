import { createApp } from "./app.js"

const port = Number(process.env.PORT ?? 3001)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535")
}

const serveFrontend =
  !process.argv.includes("--api-only") &&
  !process.execArgv.some(arg => arg === "--watch" || arg.startsWith("--watch="))

const server = createApp({ serveFrontend }).listen(port, "0.0.0.0", () => {
  console.log(`API server listening on port ${port}`)
})

function shutdown() {
  server.close(() => {
    process.exit(0)
  })
}

process.on("SIGINT", shutdown)
process.on("SIGTERM", shutdown)
