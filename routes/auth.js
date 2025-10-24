const express = require("express");
const { sendOtpEmail } = require("../utils/mailer");

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

module.exports = function authRouter(prisma) {
  const router = express.Router();

  router.post("/send-otp", async (req, res) => {
    try {
      const { email } = req.body || {};
      if (!email || typeof email !== "string") {
        return res.status(400).json({ error: "Email is required" });
      }

      const otp = generateOtp();

      const user = await prisma.user.upsert({
        where: { email },
        create: { email, otp },
        update: { otp },
      });

      await sendOtpEmail({ toEmail: email, otp });

      return res.json({ message: "OTP sent", statusCode: 200 });
    } catch (error) {
      console.error("send-otp error", error);
      return res
        .status(500)
        .json({ error: "Failed to send OTP", statusCode: 500 });
    }
  });

  router.post("/add-vehicle", async (req, res) => {
    try {
      const { email, vehicleNo } = req.body || {};

      if (!email || typeof email !== "string") {
        return res.status(400).json({ error: "Email is required" });
      }

      if (!vehicleNo || typeof vehicleNo !== "string") {
        return res.status(400).json({ error: "Vehicle number is required" });
      }

      const user = await prisma.user.findUnique({
        where: { email },
        select: { vehicleNo: true },
      });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      let updatedVehicles = [...(user.vehicleNo || [])];

      if (updatedVehicles.length >= 5) {
        updatedVehicles.shift();
      }

      updatedVehicles.push(vehicleNo);

      const updatedUser = await prisma.user.update({
        where: { email },
        data: { vehicleNo: updatedVehicles },
        select: { vehicleNo: true },
      });

      return res.json({
        message: "Vehicle added successfully",
        vehicles: updatedUser.vehicleNo,
      });
    } catch (error) {
      console.error("add-vehicle error", error);
      return res.status(500).json({ error: "Failed to add vehicle" });
    }
  });

  router.get("/vehicles/:email", async (req, res) => {
    try {
      const { email } = req.params;

      if (!email || typeof email !== "string") {
        return res.status(400).json({ error: "Email is required" });
      }

      // Get user and their vehicles
      const user = await prisma.user.findUnique({
        where: { email },
        select: { vehicleNo: true, email: true },
      });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.json({
        email: user.email,
        vehicles: user.vehicleNo || [],
      });
    } catch (error) {
      console.error("get-vehicles error", error);
      return res.status(500).json({ error: "Failed to get vehicles" });
    }
  });

  return router;
};
