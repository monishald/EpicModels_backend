const Express = require('express')
require('dotenv').config()
const port = process.env.PORT
const db = process.env.MongoDB
const mongoose = require('mongoose')
console.log(db)
const cors = require('cors')
// const passport = require("passport");
// require('./Router/Passport')
// const session = require("express-session");
const jwt = require("jsonwebtoken");


// const session = require('express-session')
// const Mongodbsession = require('connect-mongodb-session')(session)

//moongoose connect
mongoose.connect(db)
    .then(() => console.log("MongoDB connect successful"))
    .catch(err => console.log("Not connect:", err))


const app = Express() //express function in app
// const store = new Mongodbsession({//session store
//     uri: process.env.MongoDB,
//     collection: 'Sessions-Demo'
// })

// app.use(
//     session({
//         secret: "secretkey",
//         resave: false,
//         saveUninitialized: true,
//     })
// );


// app.use(passport.initialize());
// app.use(passport.session());

// // STEP 1: Redirect to Google
// app.get(
//     "/auth/google",
//     passport.authenticate("google", { scope: ["profile", "email"] })
// );

// // STEP 2: Callback URL
// app.get(
//     "/auth/google/callback",
//     passport.authenticate("google", { failureRedirect: "/login" }),
//     (req, res) => {
//         const token = jwt.sign(req.user, "jwt_secret", { expiresIn: "1d" });

//         // Redirect to frontend
//         res.redirect(`http://localhost:3000`);
//     }
// );

app.use(Express.json())
app.use(Express.urlencoded({ extended: true }))
app.use(cors({

    origin: ['http://localhost:3000', 'https://epic-models.vercel.app'],
    credentials: true
}))

const login = require('./Router/Loginrouter')
const Otp = require('./Router/Otprouter')
const google = require('./Router/Googlerouter')

app.use(login)
app.use(Otp)
app.use(google)

app.listen(port, () => {
    console.log("Server is running", port);
})