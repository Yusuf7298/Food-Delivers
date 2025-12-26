import orderModel from "./models/orderModel.js";
import { emitNewOrder, emitOrderStatus } from "./socket.js";

let changeStream;

export const startOrderWatcher = () => {
  if (changeStream) return changeStream;

  changeStream = orderModel.watch();

  changeStream.on("change", (change) => {
    if (change.operationType === "insert") {
      emitNewOrder(change.fullDocument);
    }

    if (change.operationType === "update" && change.updateDescription?.updatedFields) {
      const updatedStatus = change.updateDescription.updatedFields.status;
      if (updatedStatus) {
        emitOrderStatus(change.documentKey._id, {
          orderId: change.documentKey._id,
          status: updatedStatus,
        });
      }
    }
  });

  changeStream.on("error", () => {
    changeStream = null;
  });

  return changeStream;
};

export const stopOrderWatcher = () => {
  if (changeStream) {
    changeStream.close();
    changeStream = null;
  }
};
