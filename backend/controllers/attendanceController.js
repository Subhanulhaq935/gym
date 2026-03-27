const Attendance = require("../models/Attendance");
const ClassSchedule = require("../models/ClassSchedule");

const markAttendance = async (req, res) => {
    try {
        const { classSchedule, member, status, date } = req.body;

        const classDoc = await ClassSchedule.findById(classSchedule);
        if (!classDoc) {
            return res.status(404).json({ message: "Class not found" });
        }

        if (classDoc.trainer.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not allowed to mark attendance for this class" });
        }

        const attendanceDate = date ? new Date(date) : new Date();
        attendanceDate.setHours(0, 0, 0, 0);

        const record = await Attendance.findOneAndUpdate(
            {
                classSchedule,
                member,
                date: attendanceDate
            },
            {
                classSchedule,
                trainer: req.user.id,
                member,
                status: status || "present",
                date: attendanceDate
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        res.json({
            message: "Attendance marked successfully",
            attendance: record
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

const getMyAttendance = async (req, res) => {
    try {
        const attendance = await Attendance.find({ member: req.user.id })
            .populate("trainer", "name email")
            .populate("classSchedule", "title startTime endTime")
            .sort({ date: -1 });

        res.json({
            message: "Attendance fetched successfully",
            attendance
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

const getClassAttendance = async (req, res) => {
    try {
        const classDoc = await ClassSchedule.findById(req.params.id);
        if (!classDoc) {
            return res.status(404).json({ message: "Class not found" });
        }

        if (classDoc.trainer.toString() !== req.user.id && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not allowed to view this attendance" });
        }

        const records = await Attendance.find({ classSchedule: req.params.id })
            .populate("member", "name email")
            .sort({ date: -1 });

        res.json({
            message: "Class attendance fetched successfully",
            attendance: records
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    markAttendance,
    getMyAttendance,
    getClassAttendance
};
