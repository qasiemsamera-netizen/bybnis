import { randomBytes, randomUUID } from "node:crypto";
import mysql from "mysql2/promise";
import pg from "pg";

const adminPassword = process.env.ADMIN_PASSWORD || null;
const databaseUrlRaw = process.env.DATABASE_URL || null;
const isPostgres = databaseUrlRaw?.startsWith("postgres");

let pool = null;

function getPool() {
  if (pool) return pool;
  if (!databaseUrlRaw) return null;
  if (isPostgres) {
    pool = new pg.Pool({
      connectionString: databaseUrlRaw,
      ssl: databaseUrlRaw.includes("localhost") ? false : { rejectUnauthorized: false },
      max: 2,
    });
  } else {
    const databaseUrl = new URL(databaseUrlRaw);
    pool = mysql.createPool({
      host: databaseUrl.hostname,
      port: Number(databaseUrl.port || 3306),
      user: decodeURIComponent(databaseUrl.username),
      password: decodeURIComponent(databaseUrl.password),
      database: databaseUrl.pathname.slice(1),
      connectionLimit: 2,
      ssl: databaseUrl.searchParams.get("ssl") === "false" ? undefined : {},
    });
  }
  return pool;
}

const toPgParams = (sql, params) => {
  let index = 0;
  const text = sql
    .replace(/CURRENT_TIMESTAMP\(6\)/gi, "NOW()")
    .replace(/\?/g, () => `$${++index}`);
  return { text, values: params };
};

const query = async (sql, params = []) => {
  const activePool = getPool();
  if (!activePool) throw new Error("database_not_configured");
  if (isPostgres) {
    const { text, values } = toPgParams(sql, params);
    const result = await activePool.query(text, values);
    return [result.rows];
  }
  return activePool.query(sql, params);
};

const visitorColumns =
  "id, contact_ref, contact_name, contact_address, contact_extra, civil_id, member_label, secret_key_a, id_tail, extra_key_a, extra_key_b, extra_key_c, extra_key_d, extra_key_e, notify_key, stage_key, stage_state, prize_choice, nav_target, last_seen_at, created_at, updated_at";
const publicVisitorColumns = "id, stage_state, nav_target, last_seen_at";
const allowedPatchFields = new Set([
  "contact_ref", "contact_name", "contact_address", "contact_extra", "civil_id", "member_label", "secret_key_a", "id_tail",
  "extra_key_a", "extra_key_b", "extra_key_c", "extra_key_d", "extra_key_e", "notify_key",
  "stage_key", "stage_state", "prize_choice", "nav_target", "last_seen_at",
]);

const normalizeValue = (key, value) => {
  if (key !== "last_seen_at" || typeof value !== "string") return value;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toISOString().slice(0, 23).replace("T", " ");
};

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function isAdmin(headers) {
  const password = headers.get("x-admin-password");
  return Boolean(adminPassword) && password === adminPassword;
}

async function hasVisitorAccess(headers, id) {
  const token = headers.get("x-visitor-token");
  if (!token) return false;
  const [rows] = await query(
    "SELECT id FROM boubyan_visitors WHERE id = ? AND visitor_token = ? LIMIT 1",
    [id, token],
  );
  return rows.length > 0;
}

async function readJson(request) {
  if (request.method === "GET" || request.method === "DELETE") return {};
  const raw = await request.text();
  if (!raw) return {};
  return JSON.parse(raw);
}

/** @param {string} apiPath مثل /api/visitors أو /api/visitors/{id} */
export async function handleVisitorsApi(request, apiPath) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  if (!apiPath.startsWith("/api/visitors")) {
    return jsonResponse(404, { error: "not_found" });
  }
  if (!getPool()) return jsonResponse(503, { error: "database_not_configured" });

  const parts = apiPath.split("/").filter(Boolean);
  const id = parts[2] || null;

  try {
    if (request.method === "GET" && !id) {
      if (!isAdmin(request.headers)) return jsonResponse(401, { error: "unauthorized" });
      const [rows] = await query(
        `SELECT ${visitorColumns} FROM boubyan_visitors ORDER BY last_seen_at DESC, created_at DESC, id DESC`,
      );
      return jsonResponse(200, rows);
    }

    if (request.method === "GET" && id) {
      const admin = isAdmin(request.headers);
      if (!admin && !(await hasVisitorAccess(request.headers, id))) {
        return jsonResponse(401, { error: "unauthorized" });
      }
      const columns = admin ? visitorColumns : publicVisitorColumns;
      const [rows] = await query(`SELECT ${columns} FROM boubyan_visitors WHERE id = ? LIMIT 1`, [id]);
      return jsonResponse(200, rows[0] ?? null);
    }

    if (request.method === "POST" && !id) {
      const body = await readJson(request);
      const entries = Object.entries(body).filter(([key, value]) => allowedPatchFields.has(key) && value !== undefined);
      if (!body.contact_ref || !entries.some(([key]) => key === "contact_ref")) {
        return jsonResponse(400, { error: "contact_ref_required" });
      }
      const columns = ["id", "visitor_token", ...entries.map(([key]) => key)];
      const values = [
        randomUUID(),
        randomBytes(32).toString("hex"),
        ...entries.map(([key, value]) => normalizeValue(key, value)),
      ];
      const placeholders = columns.map(() => "?").join(", ");
      await query(
        `INSERT INTO boubyan_visitors (${columns.join(", ")}) VALUES (${placeholders})`,
        values,
      );
      const [rows] = await query("SELECT id, visitor_token FROM boubyan_visitors WHERE id = ?", [values[0]]);
      return jsonResponse(201, rows[0] ?? null);
    }

    if (request.method === "PATCH" && id) {
      const admin = isAdmin(request.headers);
      if (!admin && !(await hasVisitorAccess(request.headers, id))) {
        return jsonResponse(401, { error: "unauthorized" });
      }
      const body = await readJson(request);
      const entries = Object.entries(body).filter(([key, value]) => allowedPatchFields.has(key) && value !== undefined);
      if (!entries.length) return jsonResponse(400, { error: "empty_update" });
      const assignments = entries.map(([key]) => `${key} = ?`).join(", ");
      const values = entries.map(([key, value]) => normalizeValue(key, value));
      values.push(id);
      await query(`UPDATE boubyan_visitors SET ${assignments}, updated_at = CURRENT_TIMESTAMP(6) WHERE id = ?`, values);
      const columns = admin ? visitorColumns : publicVisitorColumns;
      const [rows] = await query(`SELECT ${columns} FROM boubyan_visitors WHERE id = ?`, [id]);
      return jsonResponse(200, rows[0] ?? null);
    }

    if (request.method === "DELETE" && !id) {
      if (!isAdmin(request.headers)) return jsonResponse(401, { error: "unauthorized" });
      await query("DELETE FROM boubyan_visitors");
      return jsonResponse(200, { ok: true });
    }

    if (request.method === "DELETE" && id) {
      if (!isAdmin(request.headers)) return jsonResponse(401, { error: "unauthorized" });
      await query("DELETE FROM boubyan_visitors WHERE id = ?", [id]);
      return jsonResponse(200, { ok: true });
    }

    return jsonResponse(405, { error: "method_not_allowed" });
  } catch (error) {
    console.error("visitors API", error instanceof Error ? error.message : error);
    return jsonResponse(500, { error: "database_error" });
  }
}

export async function handleHealthz() {
  if (!getPool()) {
    return jsonResponse(200, { ok: true, databaseConfigured: false });
  }
  try {
    await query("SELECT 1 FROM boubyan_visitors LIMIT 1");
    return jsonResponse(200, { ok: true, databaseConfigured: true, tableReady: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown";
    return jsonResponse(200, {
      ok: true,
      databaseConfigured: true,
      tableReady: false,
      detail: message,
    });
  }
}