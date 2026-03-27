const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
    {
        classSchedule: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ClassSchedule",
            required: true
        },
        trainer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        member: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        status: {
            type: String,
            enum: ["present", "absent"],
            default: "present"
        },
        date: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true }
);

attendanceSchema.index({ classSchedule: 1, member: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Attendance", attendanceSchema);
