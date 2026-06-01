import express from "express";
const paymentRouter = express.Router();
import paymentModel from "../models/payments.model.js";
import mongoose from "mongoose";

// Create payment
// localhost:5000/api/payment/new
paymentRouter.post('/new', async (req, res) => {
    try {
        const { carOwner, serviceRecordId, amount, paymentMethod, status, notes } = req.body;
        
        if (!carOwner || !serviceRecordId || !amount) {
            return res.status(400).json({ "Error": "carOwner, serviceRecordId, and amount are required" });
        }

        let payment = await paymentModel.create({
            carOwner,
            serviceRecordId,
            amount,
            paymentMethod,
            status: status || "completed",
            paymentDate: new Date(),
            notes,
        });

        payment = await paymentModel.findById(payment._id).populate({
            path: 'serviceRecordId',
            populate: ["plateNumber", "serviceCode"]
        });
        
        res.status(201).json({ payment });
    } catch (err) {
        res.status(500).json({ "Error": err.message });
    }
});

// Get all payments
// localhost:5000/api/payment/all
paymentRouter.get("/all", async (req, res) => {
    try {
        const payments = await paymentModel.find()
            .populate({
                path: 'serviceRecordId',
                populate: ["plateNumber", "serviceCode"]
            })        
        if (payments.length == 0) {
            res.status(404).json({ "message": "There are no payments here" });
        } else {
            res.status(200).json({ payments });
        }
    } catch (err) {
        res.status(500).json({ "Error": err.message });
    }
});

// Get payment by ID
// localhost:5000/api/payment/:id
paymentRouter.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ "Error": "Invalid payment ID" });
        }

        const payment = await paymentModel.findById(id)
            .populate({
                path: 'serviceRecordId',
                populate: ["plateNumber", "serviceCode"]
            });
        
        if (!payment) {
            res.status(404).json({ "message": "Payment not found" });
        } else {
            res.status(200).json({ payment });
        }
    } catch (err) {
        res.status(500).json({ "Error": err.message });
    }
});

// Update payment
// localhost:5000/api/payment/update/:id
paymentRouter.put("/update/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { carOwner, serviceRecordId, amount, paymentMethod, status, notes } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ "Error": "Invalid payment ID" });
        }

        const updateData = {};
        if (carOwner) updateData.carOwner = carOwner;
        if (serviceRecordId) updateData.serviceRecordId = serviceRecordId;
        if (amount) updateData.amount = amount;
        if (paymentMethod) updateData.paymentMethod = paymentMethod;
        if (status) updateData.status = status;
        if (notes !== undefined) updateData.notes = notes;

        const payment = await paymentModel.findByIdAndUpdate(
            id,
            updateData,
            { new: true }
        );

        if (!payment) {
            res.status(404).json({ "message": "Payment not found" });
        } else {
            res.status(200).json({ message: "Payment updated", payment });
        }
    } catch (err) {
        res.status(500).json({ "Error": err.message });
    }
});

// Delete payment
// localhost:5000/api/payment/delete/:id
paymentRouter.delete("/delete/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ "Error": "Invalid payment ID" });
        }

        const payment = await paymentModel.findByIdAndDelete(id);

        if (!payment) {
            res.status(404).json({ "message": "Payment not found" });
        } else {
            res.status(200).json({ "message": "Payment deleted", payment });
        }
    } catch (err) {
        res.status(500).json({ "Error": err.message });
    }
});

export default paymentRouter;
