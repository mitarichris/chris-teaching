import express from "express"
const app =express()
import cors from "cors" 
import dotenv from "dotenv"
import mongoose from "mongoose"
import serviceRouter from "./routes/services.route.js"
import carsRouter from "./routes/cars.route.js"
import serviceRecordRouter from "./routes/serviceRecords.route.js"
import userRouter from "./routes/user.route.js"
import paymentRouter from "./routes/payments.route.js"

dotenv.config()


app.use(express.json())
app.use(cors())

app.use("/api/service",serviceRouter)
app.use("/api/car",carsRouter)
app.use("/api/servicerecord",serviceRecordRouter)
app.use("/api/user",userRouter)
app.use("/api/payment",paymentRouter)

mongoose.connect(process.env.MONGO_URI)
.then(console.log(`The connections has been established`))
.catch((err)=>{
    console.log(err.message)
})


app.listen(process.env.PORT,()=>{
    console.log("The express app is running at 5000")
})