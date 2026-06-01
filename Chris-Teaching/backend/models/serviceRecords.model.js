import mongoose, { Mongoose } from "mongoose";

const serviceRecordSchema = mongoose.Schema(
  {
    recordNumber: {
      type: mongoose.Types.ObjectId,
      auto: true,
    },
    serviceDate: {
      type: Date,
      default: new Date(),
    },
    plateNumber: {
      type: mongoose.Schema.Types.ObjectId,
      ref : "Cars",
      required: true,
    },
    serviceCode: {
      type: mongoose.Schema.Types.ObjectId,
      ref : "Services",
      required: true,
    },
    mechanicName: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed"],
      default: "completed",
    },
  },
  {
    timestamps: true,
  },
);

const serviceRecordModel = mongoose.model(
  "ServiceRecord",
  serviceRecordSchema,
);

export default serviceRecordModel;
