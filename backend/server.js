require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/error");

const app = express();

/* ---------- middleware ---------- */
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== "production") app.use(morgan("dev"));

// Static file serving for uploaded records
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* ---------- routes ---------- */
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "medicare-backend",
    env: process.env.NODE_ENV || "development",
    time: new Date().toISOString(),
    dbConnected: require("mongoose").connection.readyState === 1,
  });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/appointments", require("./routes/appointmentRoutes"));
app.use("/api/records", require("./routes/recordRoutes"));
app.use("/api/prescriptions", require("./routes/prescriptionRoutes"));
app.use("/api/availability", require("./routes/availabilityRoutes"));
app.use("/api/search", require("./routes/searchRoutes"));

/* ---------- error handling ---------- */
app.use(notFound);
app.use(errorHandler);

/* ---------- boot ---------- */
const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(
      `\x1b[36m[server] running in ${process.env.NODE_ENV || "development"} on http://localhost:${PORT}\x1b[0m`
    );
  });
})();
