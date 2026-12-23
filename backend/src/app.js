
import express from "express";
import cors from "cors";
import foodRoutes from "./routes/food.routes.js";
import orderRoutes from "./routes/order.routes.js";
import userRoutes from "./routes/user.routes.js";

import chatRoutes from "./routes/chat.routes.js";

import paymentRoutes from "./routes/payment.routes.js";

import sessionMiddleware from "./middlewares/session.middleware.js";

const app = express();

export const allowedFrontendOrigins = [
    "http://localhost:5173",
    "http://localhost:8080",
    "https://foodhub-s-nine.vercel.app"
];

// Allow requests from our frontend
app.use(cors({
    origin: allowedFrontendOrigins,
    credentials: true
}));

// Parse incoming JSON data
app.use(express.json());

// Parse form data
app.use(express.urlencoded({ extended: true }));


app.use(sessionMiddleware);

app.use("/api/foods", foodRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/users", userRoutes);
app.use("/api/payments", paymentRoutes)

app.use("/api/chat", chatRoutes);






// Test route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Restaurant backend is running!",
  });
});

export default app;
