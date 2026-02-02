import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import PostsRoutes from "./routes/post.js";
import UserRoutes from "./routes/user.js";
dotenv.config();
const app = express();

app.use(express.json());
app.use(cors());
app.use(UserRoutes);
app.use(PostsRoutes);

app.use(express.static("uploads"));

const start = async () => {
    try {
        await mongoose.connect(process.env.MONGODBURL);
        console.log("Connected to db");
    } catch (err) {
        console.log("DB Connection Error:", err.message);
    }
}



app.listen(9080, () => {
    console.log("Server is running on port 9080");
});

start();
