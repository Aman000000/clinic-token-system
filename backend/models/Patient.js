const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    age: {
        type: Number,
        required: true
    },

    phone: {
        type: String,
        required: true
    },

    tokenNumber: {
        type: Number,
        required: true
    },

    status: {
        type: String,
        enum: ["Waiting", "In Progress", "Completed"],
        default: "Waiting"
    }

}, { timestamps: true });

module.exports = mongoose.model("Patient", patientSchema);