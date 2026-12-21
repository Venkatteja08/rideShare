const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({

    
    rideId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Ride",
        required : true
    },

    passengerId :{
        type : mongoose.Schema.Types.ObjectId,
        ref : "User",
        required : true
    },

    requestedSeats : {
        type : Number,
        required : true,
        min : 1,
        max : 6
    },

    totalPrice : {
        type : Number,
        required : true,
        min : 0
    },

    status : {
        type : String,
        enum : ["Pending", "Approved", "Rejected", "Cancelled", "Completed"],
        default : "Pending"
    }


    
},{timestamps : true});

const Booking = mongoose.model("Booking",bookingSchema);

module.exports = Booking;