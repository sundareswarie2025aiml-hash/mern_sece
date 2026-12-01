const dns = require("dns");
dns.setDefaultResultOrder("ipv4first");

require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");


const connectDB = require("./config/db");


const studentRoutes = require("./routes/students.routes");


const { requestLogger } = require("./middlewares/logger.middleware");
const { error_handler } = require("./middlewares/error_handler.middleware");


const app = express();
const PORT = process.env.PORT || 3000 ;


connectDB();


const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((item) => item.trim())
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
        allowedOrigins.includes(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"]
  })
);


app.use(express.json());
app.use(requestLogger);


// Home Path
app.get("/", (req, res) => {
  res.json({ success: true, message: "Student API is running." });
});


app.use("/api/students", studentRoutes);


app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found."
  });
});


app.use(error_handler);


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});




