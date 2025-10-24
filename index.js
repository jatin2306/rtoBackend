const express = require("express");
const dotenv = require("dotenv");
const { PrismaClient } = require("./generated/prisma");

dotenv.config();

const app = express();
const prisma = new PrismaClient();

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ status: "ok" });
});

const authRouter = require("./routes/auth");
app.use("/auth", authRouter(prisma));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
