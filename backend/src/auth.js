import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 16) {
    throw new Error(
      "JWT_SECRET is missing or too short (min 16 chars). Configure it in backend/.env."
    );
  }
  return secret;
}

export function signAdminToken(admin) {
  return jwt.sign(
    {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    },
    getJwtSecret(),
    { expiresIn: "7d" }
  );
}

export function requireAdminAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      error_code: "UNAUTHENTICATED",
      message: "Admin authentication token is required.",
    });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.admin = decoded;
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      error_code: "INVALID_TOKEN",
      message: "Session expired or invalid token. Please sign in again.",
    });
  }
}
