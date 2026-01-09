require("dotenv").config();
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "UP",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/info", (req, res) => {
  res.json({
    service: process.env.SERVICE_NAME || "gateway-demo",
    environment: process.env.NODE_ENV || "dev",
    pod: {
      name: process.env.POD_NAME || "local-machine",
      namespace: process.env.POD_NAMESPACE || "local",
      node: process.env.NODE_NAME || "unknown",
    },
    version: process.env.VERSION || "v1",
    time: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
