import express from "express";
const serviceRecordRouter = express.Router();
import serviceRecordModel from "../models/serviceRecords.model.js";

serviceRecordRouter.post("/new", async (req, res) => {
  try {
    const { carId, serviceId, serviceDate, mechanicName, notes, status } = req.body;
    const serviceRecord = await serviceRecordModel.create({
      plateNumber: carId,
      serviceCode: serviceId,
      serviceDate,
      mechanicName,
      notes,
      status,
    });
    res.status(201).json({ serviceRecord });
  } catch (err) {
    res.status(500).json({ Error: err.message });
  }
});

serviceRecordRouter.put("/update/:id", async (req, res) => {
  try {
    const { carId, serviceId, serviceDate, mechanicName, notes, status } = req.body;
    const updateData = {};
    if (carId) updateData.plateNumber = carId;
    if (serviceId) updateData.serviceCode = serviceId;
    if (serviceDate) updateData.serviceDate = serviceDate;
    if (mechanicName !== undefined) updateData.mechanicName = mechanicName;
    if (notes !== undefined) updateData.notes = notes;
    if (status) updateData.status = status;

    const serviceRecord = await serviceRecordModel.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    if (!serviceRecord) {
      return res.status(404).json({ Error: "Service record not found" });
    }
    res.status(200).json({ serviceRecord });
  } catch (err) {
    res.status(500).json({ Error: err.message });
  }
});

serviceRecordRouter.delete("/delete/:id", async (req, res) => {
  try {
    const serviceRecord = await serviceRecordModel.findByIdAndDelete(req.params.id);
    if (!serviceRecord) {
      return res.status(404).json({ Error: "Service record not found" });
    }
    res.status(200).json({ message: "Service record deleted successfully" });
  } catch (err) {
    res.status(500).json({ Error: err.message });
  }
});

serviceRecordRouter.get("/all",async(req,res)=>{
    try {
        const serviceRecords = await serviceRecordModel.find()
            .populate("plateNumber")
            .populate("serviceCode");
        res.status(200).json({serviceRecords})
    } catch (err) {
        res.status(500).json({ Error: err.message });
    }
});

export default serviceRecordRouter