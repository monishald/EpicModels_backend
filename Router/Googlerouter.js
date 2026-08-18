const express = require("express");
const jwt = require("jsonwebtoken");

const Loginmodel = require("../Models/Loginmodel");
const verifyGoogleToken = require("../Middleware/GoogleAuth");

const app = express.Router();

app.post("/google-login", async (req, res) => {

    try {

        const { token } = req.body;

        console.log("Received Google token:", !!token);

        // --------------------------------
        // 1. Check token
        // --------------------------------

        if (!token) {

            return res.status(400).json({
                success: false,
                message: "Google token is required"
            });

        }

        // --------------------------------
        // 2. Verify Google token
        // --------------------------------

        const googleUser = await verifyGoogleToken(token);

        console.log("Google User:", googleUser);

        const {
            sub,
            email,
            given_name,
            family_name
        } = googleUser;

        // --------------------------------
        // 3. Check email
        // --------------------------------

        if (!email) {

            return res.status(400).json({
                success: false,
                message: "Google email not found"
            });

        }

        // --------------------------------
        // 4. Find existing user
        // --------------------------------

        let user = await Loginmodel.findOne({
            email: email
        });

        // --------------------------------
        // 5. Create user if not exists
        // --------------------------------

        if (!user) {
            const lastuser = await Loginmodel.findOne().sort({ id: -1 })
            // console.log("lastuser", lastuser)
            const ids = lastuser ? lastuser.id + 1 : 1
            // console.log(ids)
            user = new Loginmodel({
                 
                id:ids,
                
                googleId: sub,

                firstname: given_name || "",

                lastname: family_name || "",

                email: email,

                mobilenumber: "",

                password: "",

                countrycode: ""

            });

            await user.save();

            console.log("New Google user created");

        }

        // --------------------------------
        // 6. Existing user
        // --------------------------------

        else {

            // If existing account doesn't have googleId
            if (!user.googleId) {

                user.googleId = sub;

                await user.save();

                console.log("Google ID added to existing user");

            }

        }

        // --------------------------------
        // 7. Create YOUR JWT
        // --------------------------------

        const jwtToken = jwt.sign(

            {
                id: user._id,
                email: user.email
            },

            process.env.JWT_SECRET,

            {
                expiresIn: "7d"
            }

        );

        // --------------------------------
        // 8. Send response
        // --------------------------------

        return res.status(200).json({

            success: true,

            message: "Google login successful",

            token: jwtToken,

            user: {
                
                id: user._id,

                firstname: user.firstname,

                lastname: user.lastname,

                email: user.email,

                mobilenumber: user.mobilenumber

            }

        });

    }

    catch (error) {

        console.log("Google Login Error:", error);

        return res.status(500).json({

            success: false,

            message: "Google login failed"

        });

    }

});

module.exports = app;