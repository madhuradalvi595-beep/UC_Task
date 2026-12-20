const express = require("express");

const app = express();

app.use(express.json());

app.post("/webhook", (req, res) => {

    console.log("Webhook received!");
    console.log("All headers:", req.headers);
    console.log("Delivery ID:", req.headers["deliveryid"]);
    console.log("Event ID:", req.headers["eventid"]);

    console.log("Received data:", req.body);

    res.status(200).json({
        message: "Webhook received successfully"
    });
});

app.listen(6001, () => {
    console.log("Receiver running on port 6001");
});