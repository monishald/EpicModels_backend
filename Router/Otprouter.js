const nodemailer = require('nodemailer')
const otpmodel = require('../Models/Otpmodel')
const loginmodel = require('../Models/Loginmodel')
const Express = require('express');
const { WhatsApp } = require('twilio/lib/twiml/VoiceResponse');
const otpStore = {};
const app = Express.Router()
const accountSid = process.env.twilioSID;
const authToken = process.env.twilioAuthToken;
const fromNumber = process.env.twilioNumber
const fromWhatsApp = process.env.twilioWhatsAppNumber;
const client = require('twilio')(accountSid, authToken);

// ✅ Send OTP

app.post("/send-otp", async (req, res) => {

    try {

        const { email, mobilenumber, type } = req.body;

        const query = type === "email" ? { email } : { mobilenumber };

        console.log(query)

        let user = await otpmodel.findOne(
            query.email
                ? { email: query.email }
                : { mobilenumber: query.mobilenumber }
        );

        if (!user) {
            user = new otpmodel({
                email: type === "email" ? email : undefined,
                mobilenumber:
                    type !== "email"
                        ? mobilenumber
                        : undefined
            });
        }
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        const expiryTime = new Date(Date.now() + 2 * 60 * 1000); // 30 sec

        user.otp = otp;
        user.otpExpiry = expiryTime; // ✅ FIXED
        user.isVerified = false;

        await user.save();

        console.log("OTP:", otp);
        console.log("Current Time:", Date.now());
        console.log("Expiry Time:", expiryTime.getTime());

        // resend restriction (optional fix)
        if (user.lastOtpSent && Date.now() - user.lastOtpSent < 30000) {
            return res.json({
                success: false,
                message: "Wait 30 seconds before requesting new OTP"
            });
        }

        user.lastOtpSent = Date.now();
        await user.save();
        // =========================================
        // CREATE OR REPLACE RECORD
        // =========================================

        if (!user) {

            user = new otpmodel(query);

        }

        // Replace old OTP data
        user.otp = otp;
        user.otpExpiry = expiryTime;
        user.lastOtpSent = new Date();
        user.isVerified = false;

        await user.save();

        console.log("OTP:", otp);
        console.log("OTP expiry:", expiryTime);

        // ✅ SEND BASED ON TYPE
        if (type === "email") {
            console.log("email verified:", type)
            const transporter = nodemailer.createTransport({
                service: "gmail",
                auth: {
                    user: process.env.User_email,
                    pass: process.env.User_passkey
                }
            });

            await transporter.sendMail({
                to: email,
                subject: "OTP Verification",
                text: `Your OTP is ${otp}. It expires in 2 minutes.`
            });
            return res.json({
                success: true,
                message: "OTP sent successfully",
                type
            });

        }
        else if (type === "sms") {

            console.log("mobile:", mobilenumber)

            try {
                await client.messages.create({
                    body: `Your OTP is ${otp}. It expires in 2 minutes.`,
                    from: fromNumber,
                    to: `+91${mobilenumber}`
                });

                return res.json({
                    success: true,
                    message: "OTP sent successfully",
                    type
                });

            } catch (err) {
                console.log(err);
                res.status(500).send({ success: false });

            }
        }
        // {WhatsApp}
        else if (type === "whatsappnumber") {

            console.log("whatsappnumber:", mobilenumber);

            try {

                await client.messages.create({
                    body: `Your OTP is ${otp}. It expires in 2 minutes.`,
                    from: fromWhatsApp,
                    to: `whatsapp:+91${mobilenumber}`
                });

                return res.json({
                    success: true,
                    message: "OTP sent successfully",
                    type
                });

            } catch (error) {

                console.error("SEND OTP ERROR:", error);

                return res.status(500).json({
                    success: false,
                    message: "Unable to send OTP"
                });
            }
        }


    } catch (err) {
        console.log(err);
        res.status(500).send({ success: false });
    }

});


app.post("/verify-otp", async (req, res) => {

    try {
        const { email, mobilenumber, otp, type } = req.body;
        console.log("verify:", email, type)

        const query = type === "email" ? { email } : { mobilenumber };
        console.log("Query:-", query)

        const user = await otpmodel.findOne(
            query.email
                ? { email: query.email }
                : { mobilenumber: query.mobilenumber }
        );
        console.log(user)
        console.log(user.otp)
        console.log(otp)

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // ❌ Check OTP exists
        if (!user.otp) {
            return res.json({ success: false, message: "No OTP found" });
        }

        // ✅ MOST IMPORTANT: Expiry check FIRST
        if (!user.otpExpiry || Date.now() > new Date(user.otpExpiry).getTime()) {
            return res.json({ success: false, message: "OTP expired" });
        }

        // ✅ Only if NOT expired → check OTP
        if (String(user.otp) !== String(otp)) {
            return res.json({ success: false, message: "Invalid OTP" });
        }

        user.isVerified = true;
        //  user.otp = null;
        //  user.otpExpiry = null;

        await user.save();

        res.json({ success: true, message: "OTP verified" });

    } catch (err) {
        console.log(err);
        res.status(500).send({ success: false });
    }
});

module.exports = app