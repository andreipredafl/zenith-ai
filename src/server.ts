import express from "express";
import { auth } from "./middleware/auth";

const app = express();

app.use("/v1", auth);

const port = Number(process.env.PORT ?? 3000);

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
