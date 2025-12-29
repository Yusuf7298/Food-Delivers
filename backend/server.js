import express from "express";
import cors from "cors";
import http from "http";
import { connectDB } from "./config/db.js";
import foodRouter from "./routes/foodRoute.js";
import userRouter from "./routes/userRoute.js";
import "dotenv/config";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";
import { initSocket } from "./socket.js";
import { startOrderWatcher } from "./orderWatcher.js";

// app config
const app = express();
const port = process.env.PORT || 4000;
const server = http.createServer(app);

//middlewares
app.use(express.json());
app.use(cors());

// api endpoints
app.use("/api/food", foodRouter);
app.use("/images", express.static("uploads"));
app.use("/api/user", userRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);

app.get("/", (req, res) => {
  res.send("API Working");
});

const io = initSocket(server);
app.set("io", io);

connectDB().then(() => {
  startOrderWatcher();
  server.listen(port, () => {
    console.log(`Server Started on port: ${port}`);
  });
});

