import { readFile } from "node:fs/promises";
import path from "node:path";
import { pool } from "../src/db";

const SEED_FILE = path.resolve(__dirname, "../db/seed.sql");

async function seed(): Promise<void> {
  await pool.query(await readFile(SEED_FILE, "utf8"));
  console.log("seed data is in place");
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
