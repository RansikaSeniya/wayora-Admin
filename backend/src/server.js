import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { checkDbHealth, ensureAdminTable, pool } from "./db.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim().length < 16) {
  console.error(
    "[Wayora Admin] FATAL: JWT_SECRET must be set in backend/.env (minimum 16 characters)."
  );
  process.exit(1);
}

const app = express();
const PORT = Number(process.env.PORT || 8001);

// Basic security headers
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

app.use(
  cors({
    origin: [
      process.env.FRONTEND_URL || "http://localhost:3001",
      "http://127.0.0.1:3001",
    ],
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

// Lightweight login rate limiter (15 attempts per 15 min per IP)
const loginAttempts = new Map();
app.use("/api/admin/login", (req, res, next) => {
  if (req.method !== "POST") return next();
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const record = loginAttempts.get(ip);

  if (!record || now > record.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + windowMs });
    return next();
  }
  if (record.count >= 15) {
    return res.status(429).json({
      success: false,
      error_code: "RATE_LIMITED",
      message: "Too many login attempts. Please wait 15 minutes and try again.",
    });
  }
  record.count += 1;
  return next();
});

app.get("/api/health", async (_req, res) => {
  const dbOk = await checkDbHealth();
  res.status(dbOk ? 200 : 503).json({
    success: dbOk,
    status: dbOk ? "ok" : "degraded",
    service: "Wayora Admin API",
    database: dbOk ? "connected" : "disconnected",
  });
});

app.use("/api/admin", adminRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error_code: "ENDPOINT_NOT_FOUND",
    message: "The requested admin API endpoint does not exist.",
  });
});

// Centralized Express error handler — never leaks raw SQL or stack traces
app.use((err, _req, res, _next) => {
  console.error("[Wayora Admin API Error]", err?.code || err?.name, err?.message);

  if (err?.type === "entity.parse.failed" || err instanceof SyntaxError) {
    return res.status(400).json({
      success: false,
      error_code: "INVALID_JSON",
      message: "Malformed JSON request body.",
    });
  }

  if (
    err?.code === "ECONNREFUSED" ||
    err?.code === "ETIMEDOUT" ||
    err?.code === "PROTOCOL_CONNECTION_LOST"
  ) {
    return res.status(503).json({
      success: false,
      error_code: "DB_UNAVAILABLE",
      message:
        "Cannot connect to MySQL (wayora_db). Please start Laragon / MySQL on 127.0.0.1:3306.",
    });
  }

  if (err?.code === "ER_NO_SUCH_TABLE") {
    return res.status(503).json({
      success: false,
      error_code: "SCHEMA_MISSING",
      message:
        "Required Wayora database tables are missing. Please run migrations in project-wayora/backend.",
    });
  }

  if (err?.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      success: false,
      error_code: "DUPLICATE_ENTRY",
      message: "A record with that unique value already exists.",
    });
  }

  return res.status(500).json({
    success: false,
    error_code: "SERVER_ERROR",
    message: "An unexpected server error occurred. Please try again.",
  });
});

async function seedDefaultAdmin() {
  const email = (process.env.DEFAULT_ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.DEFAULT_ADMIN_PASSWORD || "";
  const name = (process.env.DEFAULT_ADMIN_NAME || "Wayora Admin").trim();

  if (!email || !password) return;

  try {
    await ensureAdminTable();
    const [rows] = await pool.query(
      "SELECT id FROM admin_users WHERE email = ? LIMIT 1",
      [email]
    );
    if (!rows.length) {
      const hash = await bcrypt.hash(password, 12);
      await pool.query(
        "INSERT INTO admin_users (name, email, password, role) VALUES (?, ?, ?, ?)",
        [name, email, hash, "Super Admin"]
      );
      console.log(`[Wayora Admin] Seeded initial admin: ${email}`);
    }
  } catch (err) {
    console.warn(
      "[Wayora Admin] Database not reachable on startup (start MySQL to connect wayora_db):",
      err.code || err.message
    );
  }
}

app.listen(PORT, "127.0.0.1", async () => {
  console.log(`Wayora Admin API running at http://127.0.0.1:${PORT}`);
  await seedDefaultAdmin();
});
