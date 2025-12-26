import "dotenv/config";
import bcrypt from "bcrypt";
import userModel from "../models/userModel.js";
import { connectDB } from "../config/db.js";

const run = async () => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = "Admin" } = process.env;
  const saltRounds = Number(process.env.SALT) || 10;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error("ADMIN_EMAIL and ADMIN_PASSWORD env vars are required");
    process.exit(1);
  }

  await connectDB();

  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, saltRounds);

  const existing = await userModel.findOne({ email: ADMIN_EMAIL });

  if (!existing) {
    await userModel.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: hashedPassword,
      role: "admin",
      cartData: {},
    });
    console.log(`Admin created: ${ADMIN_EMAIL}`);
  } else {
    existing.role = "admin";
    existing.name = ADMIN_NAME;
    existing.password = hashedPassword;
    await existing.save();
    console.log(`Admin updated/promoted: ${ADMIN_EMAIL}`);
  }

  process.exit(0);
};

run().catch((err) => {
  console.error("Failed to create admin:", err);
  process.exit(1);
});
