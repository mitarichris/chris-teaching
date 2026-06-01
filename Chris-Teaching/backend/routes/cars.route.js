import express from "express";

const carsRouter = express.Router();
import carsModel from "../models/cars.model.js";

carsRouter.post("/new", async (req, res) => {
  try {
    const {
      plateNumber,
      type,
      model,
      manufacturingYear,
      driverPhone,
      mechanicName,
      carOwner,
    } = req.body;

    const car = await carsModel.create({
      plateNumber,
      type,
      model,
      manufacturingYear,
      driverPhone,
      mechanicName,
      carOwner,
    });
    res.status(201).json({ car });
  } catch (err) {
    res.status(500).json({ Error: err.message });
  }
});

carsRouter.get("/all", async (req, res) => {
  try {
    const cars = await carsModel.find();
    if (cars.length == 0) {
      res.status(404).json({ Messae: "There is no car on here" });
    } else {
      res.status(200).json({ cars });
    }
  } catch (err) {
    res.status(500).json({ Error: err.message });
  }
});

carsRouter.put("/update/:id", async (req, res) => {
  try {
    const { plateNumber, type, model, manufacturingYear, driverPhone, mechanicName, carOwner } = req.body;
    const car = await carsModel.findByIdAndUpdate(
      req.params.id,
      { plateNumber, type, model, manufacturingYear, driverPhone, mechanicName, carOwner },
      { new: true, runValidators: true }
    );
    if (!car) {
      return res.status(404).json({ Error: "Car not found" });
    }
    res.status(200).json({ car });
  } catch (err) {
    res.status(500).json({ Error: err.message });
  }
});

carsRouter.delete("/delete/:id", async (req, res) => {
  try {
    const car = await carsModel.findByIdAndDelete(req.params.id);
    if (!car) {
      return res.status(404).json({ Error: "Car not found" });
    }
    res.status(200).json({ message: "Car deleted successfully" });
  } catch (err) {
    res.status(500).json({ Error: err.message });
  }
});

export default carsRouter;
