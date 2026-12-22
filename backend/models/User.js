const mongoose = require("mongoose");

const userSchema = mongoose.Schema({
    name : {
        type : String,
        required : true,
        trim : true
    },
    email : {
        type : String,
        required : true,
        unique : true,
        lowercase : true,
        trim : true
    },

    password : {
        type : String,
        required : true
    },
    
    phone: {
        type: String,
        required: true,
        trim: true,
        match: /^[6-9]\d{9}$/
    },

}, {
    timestamps : true
}
)

const User = mongoose.model("User",userSchema);

module.exports = User;