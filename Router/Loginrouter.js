const Express = require('express')
const loginmodel = require('../Models/Loginmodel')
const UserRouter = Express.Router()
const Auth = require('../Middleware/Auth')
const jwt = require("jsonwebtoken");
const key = process.env.SecretKey
const bcrypt = require("bcrypt");

UserRouter.post('/register', async (req, res) => {
    try {
        const { firstname, lastname, password,  email, mobilenumber, countrycode } = req.body

        console.log(firstname, lastname, password,  email, mobilenumber, countrycode)

        if (!firstname || !password || !email || !mobilenumber) {

            return res.send({ success: false, message: "Login not successful" })
        }
        const existingUser = await loginmodel.findOne({email});

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email already registered"
            });
        }
        const lastuser = await loginmodel.findOne().sort({ id: -1 })
        // console.log("lastuser",lastuser)
        const ids = lastuser ? lastuser.id + 1 : 1
        // console.log(ids)

        const hashedPassword = await bcrypt.hash(req.body.password, 10);

        const newuser = new loginmodel({
            id: ids,
            password: hashedPassword,  
            firstname: firstname,
            lastname: lastname,
            email: email,
            mobilenumber: mobilenumber,
            countrycode: countrycode
          
        })
        console.log(newuser)
        const saveuser = await newuser.save()
        console.log(saveuser)

        if (saveuser) {
            return res.send({ success: true, message: 'Register succesful', saveuser })
        }
        else {
            return res.send({ success: false, message: 'Not register' })
        }
    }
    catch (err) {
        console.log("Trouble err:", err)

    }
})

UserRouter.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await loginmodel.findOne({ email });
        console.log(user)

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.json({ success: false, message: "Wrong password" });
        }

        const token = jwt.sign({ id: user._id }, "SECRET_KEY", { expiresIn: "1d" });

        res.json({ success: true, token, message: "Login successful" });

    }
    catch (err) {
        console.log("Trouble err:", err)

    }

})

UserRouter.post('/reset-password', async (req, res) => {
    try {
     const {email,password}=req.body
     const user = await loginmodel.findOne({ email });

     if (!user) {
            return res.json({ success: false, message: "User not found" });
     }
    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    user.password = hashedPassword;
        await user.save();

        res.json({ success: true, message: "Password reset successful" });


    } catch (err) {

        res.json({ success: false, message: "Error resetting password" })
    }

})

module.exports=UserRouter