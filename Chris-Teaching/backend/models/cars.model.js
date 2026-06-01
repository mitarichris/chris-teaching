import mongoose from "mongoose";

const carsSchema = mongoose.Schema(
  {
    plateNumber: String,
    type: String,
    model: String,
    manufacturingYear: Number,
    driverPhone: String,
    mechanicName: String,
    carOwner: String,
  },
  {
    timestamps: true,
  },
);

const carsModel = mongoose.model("Cars", carsSchema)

export default carsModel;