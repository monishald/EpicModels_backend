const loginmodel = require('../Models/Loginmodel')
const jwt = require("jsonwebtoken");
const key = process.env.SecretKey

const Auth = async (req, res, next) => {
    try {
        const authHeader = req.headers["authorization"];
        console.log(authHeader)
        if (!authHeader) {
            return res.status(401).send({ success: false, message: "No token provided" });
        }

        const token = authHeader.split(" ")[1]; // "Bearer <token>"
        if (!token) {
            return res.status(401).send({ success: false, message: "Invalid token format" });
        }

        // ✅ Verify token
        const decoded = jwt.verify(token, key);
        console.log(decoded)

        // ✅ Fetch user
        const user = await loginmodel.findById(decoded.id);
        if (!user) {
            return res.status(401).send({ success: false, message: "User not found" });
        }
        req.user = user;
        next()
    }
    catch (err) {
        console.log("Trouble err:", err)
    }
}

module.exports = Auth