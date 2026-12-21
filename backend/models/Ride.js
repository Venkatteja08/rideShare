const mongoose = require("mongoose");

const rideSchema = new mongoose.Schema({

    publisherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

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
        min: 0,
        max: 6
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    status : {
        type: String,
        enum: ["Active", "In Progress", "Completed", "Cancelled"],
        default: "Active"
    },

    bookingVersion: {
        type: Number,
        default: 0
    },

    rideVersion: {
        type: Number,
        default: 0
    },

    startedAt: {
        type: Date,
        default: null
    },
    
    completedAt: {
        type: Date,
        default: null
    }

}, {
    timestamps : true
});

const Ride = mongoose.model("Ride", rideSchema);

module.exports = Ride;