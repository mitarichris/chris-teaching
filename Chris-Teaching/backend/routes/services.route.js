import express from "express";
const serviceRouter = express.Router();
import serviceModel from "../models/services.model.js";
import mongoose from "mongoose";

//localhost:5000/api/service/new
serviceRouter.post('/new',async(req,res)=>{
    try {
        const {serviceName,servicePrice} = req.body;
        const service = await serviceModel.create({serviceName,servicePrice})
        res.status(201).json({service})
    } catch (err) {
        res.status(500).json({"Error": err.message})
    }
});
serviceRouter.get("/all",async(req,res)=>{
    try {
        const services = await serviceModel.find();
        if(services.length == 0){
            res.status(404).json({"message" : "There are no services  here"})
        }else{
            res.status(200).json({services})
        }
    } catch (err) {
        res.status(500).json({"Error": err.message})
    }
})

serviceRouter.put("/update/:id", async (req, res) => {
  try {
    const { serviceName, servicePrice } = req.body;
    const service = await serviceModel.findByIdAndUpdate(
      req.params.id,
      { serviceName, servicePrice },
      { new: true, runValidators: true }
    );
    if (!service) {
      return res.status(404).json({ Error: "Service not found" });
    }
    res.status(200).json({ service });
  } catch (err) {
    res.status(500).json({ Error: err.message });
  }
});

serviceRouter.delete("/delete/:id", async (req, res) => {
  try {
    const service = await serviceModel.findByIdAndDelete(req.params.id);
    if (!service) {
      return res.status(404).json({ Error: "Service not found" });
    }
    res.status(200).json({ message: "Service deleted successfully" });
  } catch (err) {
    res.status(500).json({ Error: err.message });
  }
});

export default serviceRouter