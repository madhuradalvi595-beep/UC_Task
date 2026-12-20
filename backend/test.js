require("dotenv").config();

const transporter = require("./config/mailer.js");

async function testMail() {
    try {
        await transporter.verify();
        console.log("SMTP connection successful!");
    }
    catch (error) {
        console.log("SMTP connection failed!");
        console.log(error.message);
    }
}

testMail();