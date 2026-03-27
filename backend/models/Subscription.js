const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema(
    {
        member: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        stripeCustomerId: {
            type: String,
            required: true
        },
        stripeSessionId: {
            type: String,
            required: true
        },
        stripePaymentIntentId: {
            type: String,
            default: ""
        },
        amount: {
            type: Number,
            required: true
        },
        currency: {
            type: String,
            default: "usd"
        },
        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "inactive"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Subscription", subscriptionSchema);
