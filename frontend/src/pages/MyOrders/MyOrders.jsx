import React, { useContext, useEffect, useState } from "react";
import "./MyOrders.css";
import axios from "axios";
import { StoreContext } from "../../context/StoreContext";
import { getSocket } from "../../lib/socket";

const MyOrders = () => {
  const { url, token } = useContext(StoreContext);
  const [orders, setOrders] = useState([]);

  const fetchOrders = async () => {
    try {
      const res = await axios.post(
        `${url}/api/order/userorders`,
        {},
        { headers: { token } }
      );

      if (res.data.success) {
        setOrders(res.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch orders", error);
    }
  };
  useEffect(() => {
    if (token) fetchOrders();
  }, [token]);
  useEffect(() => {
    if (!orders.length) return;

    const socket = getSocket();
    orders.forEach((order) => {
      socket.emit("join-order", order._id);
    });

    const handleStatusUpdate = ({ orderId, status }) => {
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderId ? { ...order, status } : order
        )
      );
    };

    socket.on("order-status-updated", handleStatusUpdate);

    return () => {
      socket.off("order-status-updated", handleStatusUpdate);
      orders.forEach((order) => socket.emit("leave-order", order._id));
    };
  }, [orders]);

  return (
    <div className="my-orders">
      <h2>My Orders</h2>

      <div className="orders-container">
        {orders.map((order) => (
          <div key={order._id} className="order-card">
            <img src={order.image} alt={order.name} />

            <p className="order-items">
              {order.items.map((item, index) => (
                <span key={index}>
                  {item.name} × {item.quantity}
                  {index !== order.items.length - 1 && ", "}
                </span>
              ))}
            </p>
            <p className="order-amount">${order.amount}.00</p>

            <p className="order-count">
              Items: {order.items.length}
            </p>

            <p className="order-status">
              <span className="status-dot"></span>
              <b>{order.status}</b>
            </p>

            <button onClick={fetchOrders}>Track Order</button>
          </div>
        ))}
      </div>
    </div>
  );
};
export default MyOrders;
