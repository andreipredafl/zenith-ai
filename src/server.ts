import express from "express";
import { auth } from "./middleware/auth";
import ordersRouter from "./routes/orders";

const app = express();

app.use("/v1", auth);
app.use("/v1", ordersRouter);

const port = Number(process.env.PORT ?? 3000);

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
