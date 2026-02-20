import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import cors from 'cors';

import { connectDB } from './db/connectDB.js';
import cookieParser from 'cookie-parser';
import authRouter from './routes/authRoutes.js';

const PORT = process.env.PORT || 5000;

const app = express();

// app.use((req, res, next) => {
//     console.log("REQUEST RECEIVED AT:", req.url);
//     next();
// });

app.use(cors());

app.use(express.json());

app.use(cookieParser());

app.get("/api/status", (req, res) => {
    res.send("Server is Live");
})

//auth api endpoint
app.use("/api/auth", authRouter);

//DB connection
await connectDB();

app.listen(PORT, () => {
    console.log(`Server started running at PORT ${PORT}`);
})
