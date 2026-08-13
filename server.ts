import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "online",
      appName: "clon by arif",
      version: "2.5.0-android15",
      timestamp: new Date().toISOString()
    });
  });

  // Mock Laravel Backend Sync API
  app.post("/api/laravel/sync", (req, res) => {
    const { endpoint, apiKey, clonesCount } = req.body || {};
    
    // Simulate validation
    if (endpoint && endpoint.startsWith("http")) {
      return res.json({
        success: true,
        message: "Successfully connected to Laravel Backend API",
        endpoint,
        serverTime: new Date().toISOString(),
        remotePolicy: {
          allowCloning: true,
          maxClonesPerDevice: 10,
          remoteKillswitch: false,
          activeLicenses: 1,
          syncIntervalMinutes: 15
        },
        syncedClones: clonesCount || 0
      });
    }

    return res.status(400).json({
      success: false,
      message: "Invalid Laravel API endpoint URL. Must start with http:// or https://"
    });
  });

  // System Status API
  app.get("/api/system-status", (_req, res) => {
    res.json({
      androidTargetSdk: 35, // Android 15
      minSdk: 26, // Android 8.0
      virtualizationEngine: "VirtualApp Shadow Core v4.2",
      isolationMode: "Isolated-Process-Storage",
      rootRequired: false,
      permissionsStatus: {
        QUERY_ALL_PACKAGES: "GRANTED",
        WRITE_EXTERNAL_STORAGE: "GRANTED",
        POST_NOTIFICATIONS: "GRANTED",
        REQUEST_INSTALL_PACKAGES: "GRANTED"
      }
    });
  });

  // Native Android files API
  app.get("/api/android/raw-file", (req, res) => {
    const fs = require("fs");
    const relativePath = (req.query.path as string) || "README.md";
    const fullPath = path.join(process.cwd(), "android", relativePath);

    if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
      res.setHeader("Content-Type", "text/plain");
      return res.send(fs.readFileSync(fullPath, "utf8"));
    }
    return res.status(404).json({ error: "File not found in /android/" });
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[clon by arif] Android App Cloner server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
