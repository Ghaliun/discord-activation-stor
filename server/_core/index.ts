import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import cookieParser from "cookie-parser";
import mysql from "mysql2/promise";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { adminLoginHandler, checkAdminSession, checkAdminRole, getActivationsHandler, assignRoleHandler } from "../admin";
import { getSettingsHandler, updatePasswordHandler, addStaffHandler, getStaffHandler, deleteStaffHandler } from "../settings";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.use(cookieParser());
  
  // Middleware to attach db connection
  app.use(async (req: any, res, next) => {
    try {
      if (!req.db) {
        req.db = await mysql.createConnection(process.env.DATABASE_URL || "");
      }
    } catch (error) {
      console.error("Failed to create DB connection:", error);
    }
    next();
  });
  
  registerStorageProxy(app);
  registerOAuthRoutes(app);
  
  // Admin routes
  app.post("/api/admin/login", adminLoginHandler);
  app.get("/api/admin/me", (req, res) => {
    const adminSession = req.cookies?.admin_session;
    if (!adminSession) {
      return res.status(401).json({ authenticated: false });
    }
    try {
      const session = JSON.parse(adminSession);
      return res.json({ authenticated: true, role: session.role, username: session.username });
    } catch (error) {
      return res.status(401).json({ authenticated: false });
    }
  });
  app.post("/api/admin/logout", (req, res) => {
    res.clearCookie("admin_session", { path: "/", httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" });
    return res.json({ success: true });
  });
  app.get("/api/admin/activations", checkAdminSession, getActivationsHandler);
  app.post("/api/admin/assign-role", assignRoleHandler);
  
  // Settings routes (admin only)
  app.get("/api/admin/settings", (req, res, next) => checkAdminRole(req, res, next), getSettingsHandler);
  app.post("/api/admin/settings/password", (req, res, next) => checkAdminRole(req, res, next), updatePasswordHandler);
  app.post("/api/admin/staff", (req, res, next) => checkAdminRole(req, res, next), addStaffHandler);
  app.get("/api/admin/staff", (req, res, next) => checkAdminRole(req, res, next), getStaffHandler);
  app.delete("/api/admin/staff/:id", (req, res, next) => checkAdminRole(req, res, next), deleteStaffHandler);
  
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
