const mongoose = require("mongoose");

const planSchema = new mongoose.Schema({

    trainer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    member:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    workoutPlan:{
        type: String
    },

    dietPlan:{
        type: String
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Plan", planSchema);