import express, { type ErrorRequestHandler } from "express";
import { auth } from "./middleware/auth";
import ordersRouter from "./routes/orders";
import subscriptionsRouter from "./routes/subscriptions";

const app = express();

app.disable("x-powered-by");

const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Internal Server Error" });
};

app.use("/v1", auth);
app.use("/v1", ordersRouter);
app.use("/v1", subscriptionsRouter);
app.use((_req, res) => {
  res.status(404).json({ error: "Not Found" });
});
app.use(handleError);

const port = Number(process.env.PORT ?? 3000);

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
