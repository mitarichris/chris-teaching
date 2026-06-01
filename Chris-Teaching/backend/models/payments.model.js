import mongoose from "mongoose";

const paymentSchema = mongoose.Schema(
  {
    paymentCode: {
      type: String,
      default: () => `PAY-${Date.now()}`,
      required: true,
    },
    carOwner: {
      type: String,
      required: true,
    },
    serviceRecordId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceRecord",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "card", "bank_transfer", "cheque"],
      default: "cash",
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "completed",
    },
    paymentDate: Date,
    notes: String,
  },
  {
    timestamps: true,
  },
);

const paymentModel = mongoose.model("Payment", paymentSchema);

export default paymentModel;