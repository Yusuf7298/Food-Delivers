import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    if (!process.env.MONGO_URL) {
      throw new Error("MONGO_URL is not set");
    }

    await mongoose.connect(process.env.MONGO_URL, {
      serverSelectionTimeoutMS: 15000,
    });

    console.log("DB Connected");
  } catch (err) {
    console.error("Mongo connection error:", err.message);
    throw err;
  }
};

