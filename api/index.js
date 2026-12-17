import { createApp } from "../server/app.js"

const app = createApp()

export default function handler(request, response) {
  if (typeof request.url === "string" && !request.url.startsWith("/api")) {
    request.url = `/api${request.url.startsWith("/") ? "" : "/"}${request.url}`
  }

  return app(request, response)
}
