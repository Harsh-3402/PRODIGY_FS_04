import express from "express"
import dotenv from 'dotenv'
import cors from 'cors' // Added
import dbConnect from "./DB/dbConnect.js";
import authRouter from './rout/authUser.js'
import messageRouter from './rout/messageRout.js'
import userRouter from './rout/userRout.js'
import cookieParser from "cookie-parser";
import path from "path";
import { app, server } from './Socket/socket.js'

dotenv.config();
const __dirname = path.resolve();

// --- MIDDLEWARES ---
app.use(cors({
    origin:  "http://localhost:5173" ,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// --- ROUTES ---
app.use('/api/auth', authRouter);
app.use('/api/message', messageRouter);
app.use('/api/user', userRouter);

// --- STATIC FILES (Production Only) ---
if (process.env.NODE_ENV === "production") {
    app.use(express.static(path.join(__dirname, "/frontend/dist")));
    app.get("*", (req, res) => {
        res.sendFile(path.join(__dirname, "frontend", "dist", "index.html"));
    });
}

const PORT = process.env.PORT || 3000;

// Connect to DB then start server
dbConnect().then(() => {
    server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}).catch((err) => {
    console.error("Failed to connect to DB", err);
});