import { Router } from "express";
import { pool } from "../db";

const router = Router();

const allowedStatuses = ["pending", "paid", "refunded"];
const limit = 100;

// GET /v1/orders?status=paid — list the CURRENT merchant's orders
router.get("/orders", async (req, res) => {
  const status = req.query.status;
  if (typeof status !== "string" || !allowedStatuses.includes(status)) {
    res.status(400).json({ error: `status must be one of: ${allowedStatuses.join(", ")}` });
    return;
  }

  const { rows } = await pool.query(
    "SELECT id, total_cents, status FROM orders WHERE merchant_id = $1 AND status = $2 ORDER BY id LIMIT $3",
    [req.auth.merchantId, status, limit]
  );
  res.json({ orders: rows });
});

export default router;

// Context: auth middleware sets req.auth = { merchantId: string }.
// The `orders` table has columns: id, merchant_id, total_cents, status.
