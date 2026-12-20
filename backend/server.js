
require("dotenv").config();

const mongoose = require("mongoose");
const cookieparser = require("cookie-parser");
const cors = require("cors");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const route = require("./routes/authVaults.js");
const authRoutes = require("./routes/authRoutes.js");
const endpointRoutes = require("./routes/endpoints.js");
const eventRoutes = require("./routes/events.js");
const deliveryRoutes = require("./routes/deliveries.js");
const subscriber = require("./config/redisSubscriber.js");
const Delivery = require("./models/Delivery.js");
const { deliveryQueue } = require("./config/queue.js");

const app = express();

app.use(express.json());

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(cookieparser());

app.use("/api", deliveryRoutes);
app.use("/api", endpointRoutes);
app.use("/api", eventRoutes);
app.use("/api", route);
app.use("/api/auth", authRoutes);
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "http://localhost:5173",
        credentials: true
    }
});
io.use((socket, next) => {

    const token = socket.handshake.auth?.token;

    if (!token) {
        return next(new Error("Authentication error: Token missing"));
    }

    try {
        const decoded = jwt.verify(token, process.env.jwtsecret);

        socket.userId = decoded.id;

        next();

    } catch (error) {
        next(new Error("Authentication error: Invalid token"));
    }
});
io.on("connection", (socket) => {

    const roomName = "tenant:" + socket.userId;

    socket.join(roomName);

    console.log("User connected:", socket.userId);
    console.log("Joined room:", roomName);

});
subscriber.subscribe("hookshot:feed", (error) => {

    if (error) {
        console.log("Redis subscription failed:", error.message);
    } else {
        console.log("Subscribed to hookshot:feed");
    }

});
subscriber.on("message", (channel, message) => {

    if (channel === "hookshot:feed") {

        const data = JSON.parse(message);

        const roomName = "tenant:" + data.userId;

        io.to(roomName).emit("delivery-update", data);

    }

});
const recoverPendingDeliveries = async () => {
    try {
        await deliveryQueue.waitUntilReady();
        const pendingDeliveries = await Delivery.find({
            status: "pending"
        });
        console.log("Pending deliveries found:", pendingDeliveries.length);
        for (const delivery of pendingDeliveries) {
              await deliveryQueue.add(
                "deliver-webhook",

                {
                    deliveryId: delivery._id.toString()
                },

                {
                    jobId: delivery._id.toString()
                }
            );

            console.log("Recovered delivery:", delivery._id);
        }
    } catch (error) {

        console.log("Delivery recovery failed:", error.message);

    }
};


app.get("/", (req, res) => {
    res.send("Backend is working");
});
const startServer = async () => {

    try {

        await mongoose.connect(process.env.mongodb_uri);

        console.log("database connected");

        httpServer.listen(process.env.PORT, () => {

            console.log("Server running on port " + process.env.PORT);

            recoverPendingDeliveries();

        });

    }
    catch (error) {

        console.log(error);

    }
};

startServer();
