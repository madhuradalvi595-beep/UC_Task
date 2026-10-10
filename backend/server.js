const mongoose = require("mongoose");
const cookieparser = require("cookie-parser");
const cors = require("cors");
const route = require("./routes/authVaults.js");
const authRoutes = require("./routes/authRoutes.js");
const endpointRoutes = require("./routes/endpoints.js");
const express = require("express");
const eventRoutes = require("./routes/events.js");
const app = express();
require("dotenv").config();

app.use(express.json());

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(cookieparser());

app.use("/api", endpointRoutes);
app.use("/api", eventRoutes);
app.use("/api", route);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
    res.send("Backend is working");
});

const server = async () => {
    try {
        await mongoose.connect(process.env.mongodb_uri);

        console.log("database connected");

        app.listen(process.env.PORT, () => {
            console.log("Server running on port 5000");
        });
    }
    catch (error) {
        console.log(error);
    }
};

server();