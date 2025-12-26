import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Stripe from "stripe";
import { emitOrderStatus, emitNewOrder } from "../socket.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

// placing user order for frontend
const placeOrder = async (req, res) => {
  const frontend_url = process.env.FRONTEND_URL || "http://localhost:5173";
  try {
    const newOrder = new orderModel({
      userId: req.body.userId,
      items: req.body.items,
      amount: req.body.amount,
      address: req.body.address,
    });
    await newOrder.save();
    await userModel.findByIdAndUpdate(req.body.userId, { cartData: {} });
    emitNewOrder(newOrder);

    const line_items = req.body.items.map((item) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: item.name,
        },
        unit_amount: item.price * 100,
      },
      quantity: item.quantity,
    }));

    line_items.push({
      price_data: {
        currency: "usd",
        product_data: {
          name: "Delivery Charges",
        },
        unit_amount: 2 * 100,
      },
      quantity: 1,
    });

    // Dev mode: skip Stripe and go straight to verify
    if (process.env.DEV_NO_PAYMENT === "true") {
      return res.json({
        success: true,
        session_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
      });
    }

    if (!process.env.STRIPE_SECRET_KEY) {
      return res.status(500).json({
        success: false,
        message:
          "Stripe secret key is not configured. Set STRIPE_SECRET_KEY in backend .env, or enable DEV_NO_PAYMENT for local testing.",
      });
    }

    const session = await stripe.checkout.sessions.create({
      line_items: line_items,
      mode: "payment",
      success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
      cancel_url: `${frontend_url}/verify?success=false&orderId=${newOrder._id}`,
    });

    res.json({ success: true, session_url: session.url });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

const verifyOrder = async (req, res) => {
  const { orderId, success } = req.body;
  try {
    if (success == "true") {
      await orderModel.findByIdAndUpdate(orderId, { payment: true });
      res.json({ success: true, message: "Paid" });
    } else {
      await orderModel.findByIdAndDelete(orderId);
      res.json({ success: false, message: "Not Paid" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// user orders for frontend
const userOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({ userId: req.body.userId });
    res.json({ success: true, data: orders });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// Listing orders for admin pannel
const listOrders = async (req, res) => {
  try {
    let userData = await userModel.findById(req.body.userId);
    if (userData && userData.role === "admin") {
      const orders = await orderModel.find({});
      res.json({ success: true, data: orders });
    } else {
      res.json({ success: false, message: "You are not admin" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// api for updating status
const updateStatus = async (req, res) => {
  try {
    let userData = await userModel.findById(req.body.userId);
    if (userData && userData.role === "admin") {
      const updatedOrder = await orderModel.findByIdAndUpdate(
        req.body.orderId,
        {
          status: req.body.status,
        },
        { new: true }
      );

      if (!updatedOrder) {
        return res.json({ success: false, message: "Order not found" });
      }

      emitOrderStatus(req.body.orderId, {
        orderId: req.body.orderId,
        status: updatedOrder.status,
      });

      res.json({ success: true, message: "Status Updated Successfully" });
    } else {
      res.json({ success: false, message: "You are not an admin" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

const acceptOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    const userData = await userModel.findById(req.body.userId);
    if (!userData) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const acceptedOrder = await orderModel.findOneAndUpdate(
      { _id: orderId, status: "Food Processing", acceptedBy: null },
      {
        status: "Out for delivery",
        acceptedBy: req.body.userId,
        acceptedAt: new Date(),
      },
      { new: true }
    );

    if (!acceptedOrder) {
      return res.status(409).json({
        success: false,
        message: "Order already accepted or not available",
      });
    }

    emitOrderStatus(orderId, {
      orderId,
      status: acceptedOrder.status,
    });

    res.json({ success: true, data: acceptedOrder });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Error" });
  }
};

export {
  placeOrder,
  verifyOrder,
  userOrders,
  listOrders,
  updateStatus,
  acceptOrder,
};
