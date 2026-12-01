import { Router } from "express";
import { pool } from "../db";

const router = Router();

// GET /v1/orders?status=paid — list the CURRENT merchant's orders
router.get("/orders", async (req, res) => {
  const status = req.query.status as string;
  const { rows } = await pool.query(
    "SELECT id, total_cents, status FROM orders WHERE status = $1",
    [status]
  );
  res.json({ orders: rows });
});

export default router;

// Context: auth middleware sets req.auth = { merchantId: string }.
// The `orders` table has columns: id, merchant_id, total_cents, status.
