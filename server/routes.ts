import type { Express } from "express";
import { createServer, type Server } from "node:http";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", app: "GharJaamin - Nepal Real Estate" });
  });

  const httpServer = createServer(app);
  return httpServer;
}
