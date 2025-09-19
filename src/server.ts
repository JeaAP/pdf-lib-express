import express from "express";
import bodyParser from "body-parser";
import pdfRoutes from "./routes/pdf.route";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());

// Routes
app.use("/api", pdfRoutes);

// Root endpoint
app.get("/", (_req, res) => {
  res.send("✅ PDF Export Service is running...");
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
