import express, { type Application, type Request, type Response } from "express";
import cors from "cors";
import authRouter from "./modules/auth/auth.route";
import eventRouter from "./modules/event/event.route";
import bookingRouter from "./modules/booking/booking.route";
import globalErrorHandler from "./middlewares/globalErrorHandler";

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Server logger
app.use((req: Request, res: Response, next) => {
  const start = Date.now();
  const { method, originalUrl } = req;
  console.log(`\n➡️  [REQUEST] ${method} ${originalUrl}`);
  if (req.body && Object.keys(req.body).length > 0) {
    const logBody = { ...req.body };
    if (logBody.password) logBody.password = "***";
    console.log(`   Body:`, JSON.stringify(logBody));
  }

  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(`⬅️  [RESPONSE] ${method} ${originalUrl} | Status: ${res.statusCode} | Time: ${duration}ms\n`);
  });

  next();
});

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Event & Ticket Booking Platform API is running",
  });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

app.use(globalErrorHandler);

export default app;
