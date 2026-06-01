import mongoose from "mongoose";

const serviceSchema = mongoose.Schema(
  {
    serviceCode: {
      type: String,
      default: () => `SER-${Date.now()}`, //SER-102114902
      required: true,
    },
    serviceName: String,
    servicePrice: Number,
  },
  {
    timestamps: true,
  },
);


const serviceModel = mongoose.model("Services",serviceSchema)

export default serviceModel