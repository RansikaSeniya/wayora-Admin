import express from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import { requireAdminAuth, signAdminToken } from "../auth.js";

const router = express.Router();

const VALID_ORDER_STATUSES = new Set([
  "pending",
  "packed",
  "chilled_transit",
  "out_for_delivery",
  "delivered",
  "cancelled",
]);

const VALID_INQUIRY_STATUSES = new Set(["received", "in_progress", "resolved"]);
const VALID_CATEGORIES = new Set(["Cats", "Dogs", "Kittens & Puppies"]);
const VALID_PET_TYPES = new Set(["cat", "dog"]);

function parseId(raw) {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

function makeInitials(name = "Admin") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function parseJsonField(val, fallback = []) {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

// POST /api/admin/login
router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!email || !password) {
      return res.status(422).json({
        success: false,
        error_code: "VALIDATION_ERROR",
        message: "Email and password are required.",
      });
    }

    const [rows] = await pool.query(
      "SELECT id, name, email, password, role FROM admin_users WHERE email = ? LIMIT 1",
      [email]
    );

    const admin = rows[0];
    if (!admin) {
      return res.status(401).json({
        success: false,
        error_code: "INVALID_CREDENTIALS",
        message: "Invalid admin email or password.",
      });
    }

    const valid = await bcrypt.compare(password, admin.password);
    if (!valid) {
      return res.status(401).json({
        success: false,
        error_code: "INVALID_CREDENTIALS",
        message: "Invalid admin email or password.",
      });
    }

    const profile = {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      avatarInitials: makeInitials(admin.name),
    };

    const token = signAdminToken(profile);
    return res.json({ success: true, token, admin: profile });
  } catch (err) {
    return next(err);
  }
});

// Protected routes below
router.use(requireAdminAuth);

// GET /api/admin/me
router.get("/me", (req, res) => {
  const admin = {
    id: req.admin.id,
    name: req.admin.name,
    email: req.admin.email,
    role: req.admin.role,
    avatarInitials: makeInitials(req.admin.name),
  };
  return res.json({ success: true, admin });
});

// GET /api/admin/dashboard — unified snapshot from wayora_db
router.get("/dashboard", async (_req, res, next) => {
  try {
    const [
      [orderRows],
      [orderItemRows],
      [recipeRows],
      [mealPlanRows],
      [customerRows],
      [reviewRows],
      [inquiryRows],
    ] = await Promise.all([
      pool.query("SELECT * FROM orders ORDER BY created_at DESC"),
      pool.query("SELECT * FROM order_items ORDER BY id ASC"),
      pool.query("SELECT * FROM recipes ORDER BY id DESC"),
      pool.query(`
        SELECT mp.*, COALESCE(u.name, 'Guest Pet Parent') AS customer_name, COALESCE(u.email, '') AS customer_email
        FROM meal_plans mp
        LEFT JOIN users u ON u.id = mp.user_id
        ORDER BY mp.created_at DESC
      `),
      pool.query(`
        SELECT
          u.id,
          u.name,
          u.email,
          u.pet_name,
          u.pet_type,
          u.email_verified_at,
          u.created_at,
          COALESCE(o.orders_count, 0) AS orders_count,
          COALESCE(o.total_spent, 0) AS total_spent,
          COALESCE(mp.active_plans_count, 0) AS active_plans_count
        FROM users u
        LEFT JOIN (
          SELECT user_id, COUNT(*) AS orders_count, SUM(total_amount) AS total_spent
          FROM orders
          WHERE status != 'cancelled'
          GROUP BY user_id
        ) o ON o.user_id = u.id
        LEFT JOIN (
          SELECT user_id, COUNT(*) AS active_plans_count
          FROM meal_plans
          WHERE is_paused = 0
          GROUP BY user_id
        ) mp ON mp.user_id = u.id
        ORDER BY u.created_at DESC
      `),
      pool.query(`
        SELECT r.*, rec.name AS recipe_name
        FROM reviews r
        LEFT JOIN recipes rec ON rec.id = r.recipe_id
        ORDER BY r.created_at DESC
      `),
      pool.query("SELECT * FROM contact_messages ORDER BY created_at DESC"),
    ]);

    const itemsByOrder = new Map();
    for (const item of orderItemRows) {
      const list = itemsByOrder.get(item.order_id) || [];
      list.push({
        ...item,
        unit_price: Number(item.unit_price),
        line_total: Number(item.line_total),
      });
      itemsByOrder.set(item.order_id, list);
    }

    const orders = orderRows.map((o) => ({
      ...o,
      subtotal: Number(o.subtotal),
      discount_amount: Number(o.discount_amount),
      shipping_fee: Number(o.shipping_fee),
      total_amount: Number(o.total_amount),
      items: itemsByOrder.get(o.id) || [],
    }));

    const recipes = recipeRows.map((r) => ({
      ...r,
      price: Number(r.price),
      is_active: Boolean(r.is_active),
      superfoods: parseJsonField(r.superfoods, []),
    }));

    const mealPlans = mealPlanRows.map((p) => ({
      ...p,
      weight_kg: Number(p.weight_kg),
      daily_pouches: Number(p.daily_pouches),
      monthly_price: Number(p.monthly_price),
      is_paused: Boolean(p.is_paused),
      health_goals: parseJsonField(p.health_goals, []),
    }));

    const customers = customerRows.map((c) => ({
      ...c,
      orders_count: Number(c.orders_count),
      total_spent: Number(c.total_spent),
      active_plans_count: Number(c.active_plans_count),
    }));

    const reviews = reviewRows.map((r) => ({
      ...r,
      rating: Number(r.rating),
      is_approved: Boolean(r.is_approved),
    }));

    return res.json({
      success: true,
      orders,
      recipes,
      mealPlans,
      customers,
      reviews,
      inquiries: inquiryRows,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/admin/orders/:id
router.patch("/orders/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        error_code: "INVALID_ID",
        message: "Invalid order ID.",
      });
    }

    const { status, chilled_temp } = req.body || {};
    const fields = [];
    const values = [];

    if (status !== undefined) {
      const cleanStatus = String(status).trim();
      if (!VALID_ORDER_STATUSES.has(cleanStatus)) {
        return res.status(422).json({
          success: false,
          error_code: "VALIDATION_ERROR",
          message: "Invalid order status value.",
        });
      }
      fields.push("status = ?");
      values.push(cleanStatus);
    }

    if (chilled_temp !== undefined) {
      const cleanTemp = String(chilled_temp).trim();
      if (!cleanTemp || cleanTemp.length > 20) {
        return res.status(422).json({
          success: false,
          error_code: "VALIDATION_ERROR",
          message: "Chilled temperature must be between 1 and 20 characters.",
        });
      }
      fields.push("chilled_temp = ?");
      values.push(cleanTemp);
    }

    if (!fields.length) {
      return res.status(422).json({
        success: false,
        error_code: "VALIDATION_ERROR",
        message: "Provide at least status or chilled_temp to update.",
      });
    }

    values.push(id);
    const [result] = await pool.query(
      `UPDATE orders SET ${fields.join(", ")}, updated_at = NOW() WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error_code: "NOT_FOUND",
        message: "Order not found.",
      });
    }

    const [rows] = await pool.query("SELECT * FROM orders WHERE id = ?", [id]);
    return res.json({ success: true, order: rows[0] });
  } catch (err) {
    return next(err);
  }
});

// POST /api/admin/recipes
router.post("/recipes", async (req, res, next) => {
  try {
    const {
      name,
      category,
      pet_type,
      badge,
      protein,
      moisture,
      calories,
      price,
      superfoods,
      image,
      description,
      is_active,
    } = req.body || {};

    const cleanName = String(name || "").trim();
    const cleanDesc = String(description || "").trim();
    const numericPrice = Number(price);

    if (!cleanName || !cleanDesc) {
      return res.status(422).json({
        success: false,
        error_code: "VALIDATION_ERROR",
        message: "Recipe name and description are required.",
      });
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(422).json({
        success: false,
        error_code: "VALIDATION_ERROR",
        message: "Recipe price must be a valid non-negative number.",
      });
    }

    const safeCategory = VALID_CATEGORIES.has(category) ? category : "Cats";
    const safePetType = VALID_PET_TYPES.has(pet_type) ? pet_type : "cat";

    const baseSlug = slugify(cleanName) || `recipe-${Date.now()}`;
    const [existing] = await pool.query(
      "SELECT id FROM recipes WHERE slug = ? LIMIT 1",
      [baseSlug]
    );
    const slug = existing.length
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const superfoodsJson = JSON.stringify(
      Array.isArray(superfoods) ? superfoods : []
    );

    const [result] = await pool.query(
      `INSERT INTO recipes
        (slug, name, category, pet_type, badge, protein, moisture, calories, price, rating, reviews_count, superfoods, image, description, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '5.0', 0, ?, ?, ?, ?, NOW(), NOW())`,
      [
        slug,
        cleanName,
        safeCategory,
        safePetType,
        badge ? String(badge).trim() : null,
        String(protein || "42% Protein").trim(),
        String(moisture || "78% Moisture").trim(),
        String(calories || "390 kcal / cup").trim(),
        numericPrice,
        superfoodsJson,
        String(
          image ||
            "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=85"
        ).trim(),
        cleanDesc,
        is_active === false ? 0 : 1,
      ]
    );

    const [rows] = await pool.query("SELECT * FROM recipes WHERE id = ?", [
      result.insertId,
    ]);
    const created = rows[0];
    return res.status(201).json({
      success: true,
      recipe: {
        ...created,
        price: Number(created.price),
        is_active: Boolean(created.is_active),
        superfoods: parseJsonField(created.superfoods, []),
      },
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/admin/recipes/:id
router.patch("/recipes/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        error_code: "INVALID_ID",
        message: "Invalid recipe ID.",
      });
    }

    const body = req.body || {};
    if (body.price !== undefined) {
      const p = Number(body.price);
      if (!Number.isFinite(p) || p < 0) {
        return res.status(422).json({
          success: false,
          error_code: "VALIDATION_ERROR",
          message: "Recipe price must be a valid non-negative number.",
        });
      }
    }

    const allowed = [
      "name",
      "category",
      "pet_type",
      "badge",
      "protein",
      "moisture",
      "calories",
      "price",
      "superfoods",
      "image",
      "description",
      "is_active",
    ];

    const fields = [];
    const values = [];

    for (const key of allowed) {
      if (body[key] !== undefined) {
        fields.push(`${key} = ?`);
        if (key === "superfoods") {
          values.push(JSON.stringify(Array.isArray(body[key]) ? body[key] : []));
        } else if (key === "is_active") {
          values.push(body[key] ? 1 : 0);
        } else if (key === "price") {
          values.push(Number(body[key]));
        } else {
          values.push(body[key]);
        }
      }
    }

    if (!fields.length) {
      return res.status(422).json({
        success: false,
        error_code: "VALIDATION_ERROR",
        message: "No valid recipe fields provided.",
      });
    }

    values.push(id);
    const [result] = await pool.query(
      `UPDATE recipes SET ${fields.join(", ")}, updated_at = NOW() WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error_code: "NOT_FOUND",
        message: "Recipe not found.",
      });
    }

    const [rows] = await pool.query("SELECT * FROM recipes WHERE id = ?", [id]);
    const updated = rows[0];
    return res.json({
      success: true,
      recipe: {
        ...updated,
        price: Number(updated.price),
        is_active: Boolean(updated.is_active),
        superfoods: parseJsonField(updated.superfoods, []),
      },
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/admin/recipes/:id
router.delete("/recipes/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        error_code: "INVALID_ID",
        message: "Invalid recipe ID.",
      });
    }
    const [result] = await pool.query("DELETE FROM recipes WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error_code: "NOT_FOUND",
        message: "Recipe not found.",
      });
    }
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/admin/meal-plans/:id
router.patch("/meal-plans/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        error_code: "INVALID_ID",
        message: "Invalid meal plan ID.",
      });
    }
    if (typeof req.body?.is_paused !== "boolean") {
      return res.status(422).json({
        success: false,
        error_code: "VALIDATION_ERROR",
        message: "is_paused must be a boolean.",
      });
    }

    const [result] = await pool.query(
      "UPDATE meal_plans SET is_paused = ?, updated_at = NOW() WHERE id = ?",
      [req.body.is_paused ? 1 : 0, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error_code: "NOT_FOUND",
        message: "Meal plan not found.",
      });
    }
    const [rows] = await pool.query("SELECT * FROM meal_plans WHERE id = ?", [id]);
    return res.json({
      success: true,
      mealPlan: { ...rows[0], is_paused: Boolean(rows[0].is_paused) },
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/admin/reviews/:id
router.patch("/reviews/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        error_code: "INVALID_ID",
        message: "Invalid review ID.",
      });
    }
    if (typeof req.body?.is_approved !== "boolean") {
      return res.status(422).json({
        success: false,
        error_code: "VALIDATION_ERROR",
        message: "is_approved must be a boolean.",
      });
    }

    const [result] = await pool.query(
      "UPDATE reviews SET is_approved = ?, updated_at = NOW() WHERE id = ?",
      [req.body.is_approved ? 1 : 0, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error_code: "NOT_FOUND",
        message: "Review not found.",
      });
    }
    const [rows] = await pool.query("SELECT * FROM reviews WHERE id = ?", [id]);
    return res.json({
      success: true,
      review: { ...rows[0], is_approved: Boolean(rows[0].is_approved) },
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/admin/reviews/:id
router.delete("/reviews/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        error_code: "INVALID_ID",
        message: "Invalid review ID.",
      });
    }
    const [result] = await pool.query("DELETE FROM reviews WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error_code: "NOT_FOUND",
        message: "Review not found.",
      });
    }
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/admin/inquiries/:id
router.patch("/inquiries/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        error_code: "INVALID_ID",
        message: "Invalid inquiry ID.",
      });
    }
    const cleanStatus = String(req.body?.status || "").trim();
    if (!VALID_INQUIRY_STATUSES.has(cleanStatus)) {
      return res.status(422).json({
        success: false,
        error_code: "VALIDATION_ERROR",
        message: "Invalid inquiry status value.",
      });
    }

    const [result] = await pool.query(
      "UPDATE contact_messages SET status = ?, updated_at = NOW() WHERE id = ?",
      [cleanStatus, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error_code: "NOT_FOUND",
        message: "Inquiry not found.",
      });
    }
    const [rows] = await pool.query(
      "SELECT * FROM contact_messages WHERE id = ?",
      [id]
    );
    return res.json({ success: true, inquiry: rows[0] });
  } catch (err) {
    return next(err);
  }
});

export default router;
