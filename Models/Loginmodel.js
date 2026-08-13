const mongoose=require('mongoose')


const loginSchema = mongoose.Schema({
    id: { type: Number, unique: true},
    firstname: { type: String },
    lastname: { type: String },
    email: { type: String, unique: true, required: true },
    mobilenumber: { type: String },
    password: { type: String },
    countrycode: {type: String},
    // Google account ID
    googleId: {
        type: String
    }
}, { timestamps: true });



const Loginmodel = mongoose.model('Epiclogin',loginSchema)

module.exports=Loginmodel;