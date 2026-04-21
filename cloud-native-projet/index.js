require("dotenv").config();

const path = require("path");
const express = require("express");
const { connectToMongo } = require("./src/config/db");
const productRoutes = require("./src/routes/productRoutes");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/products", productRoutes);

app.use((error, _req, res, _next) => {
  if (error?.name === "BSONError") {
    return res.status(400).json({ message: "id ghalet" });
  }

  console.error(error);
  return res.status(500).json({ message: "mouchkil f server" });
});

async function start() {
  await connectToMongo();

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error("App failed:", error);
  process.exit(1);
});
