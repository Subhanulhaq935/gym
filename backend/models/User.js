const mongoose = require("mongoose");

// Define the User Schema
const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true, // no duplicate emails
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true
        },
        role: {
            type: String,
            enum: ["admin", "trainer", "member"],
            default: "member"
        },
        phone: {
            type: String,
            default: ""
        },
        approved: {
            type: Boolean,
            default: function () {
                // Members and admin are approved by default, trainers need admin approval
                return this.role !== "trainer";
            }
        },
        subscriptionStatus: {
            type: String,
            enum: ["active", "inactive"],
            default: "inactive"
        },
        stripeCustomerId: {
            type: String,
            default: null
        }
    },
    { timestamps: true } // createdAt and updatedAt
);

module.exports = mongoose.model("User", userSchema);