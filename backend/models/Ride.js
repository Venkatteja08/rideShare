const mongoose = require("mongoose");

const rideSchema = new mongoose.Schema({

    driver : {
        type : String,
        required : true
    },

    source : {
        type : String,
        required : true
    },

    destination: {
        type: String,
        required: true
    },

    date: {
        type: String,
        required: true
    },

    time: {
        type: String,
        required: true
    },

    seats: {
        type: Number,
        required: true,
        min: 1,
        max: 6
    },

    price: {
        type: Number,
        required: true,
        min: 0
    }

}, {
    timestamps : true
});

const Ride = mongoose.model("Ride", rideSchema);

module.exports = Ride;