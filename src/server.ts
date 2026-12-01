import express, { type ErrorRequestHandler } from "express";
import { auth } from "./middleware/auth";
import cancellationsRouter from "./routes/cancellations";
import ordersRouter from "./routes/orders";
import subscriptionsRouter from "./routes/subscriptions";

const app = express();

app.disable("x-powered-by");

const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error.type === "entity.parse.failed") {
    res.status(400).json({ error: "Invalid JSON" });
    return;
  }

  if (error.status >= 400 && error.status < 500) {
    res.status(error.status).json({ error: error.message });
    return;
  }

  console.error(error);
  res.status(500).json({ error: "Internal Server Error" });
};

app.use("/v1", auth);
app.use(express.json());
app.use("/v1", ordersRouter);
app.use("/v1", subscriptionsRouter);
app.use("/v1", cancellationsRouter);
app.use((_req, res) => {
  res.status(404).json({ error: "Not Found" });
});
app.use(handleError);

const port = Number(process.env.PORT ?? 3000);

app.listen(port, (error) => {
  if (error) throw error;
  console.log(`API listening on http://localhost:${port}`);
});
