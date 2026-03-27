const ClassSchedule = require("../models/ClassSchedule");
const User = require("../models/User");
const { sendEmail } = require("../services/emailService");

const createClass = async (req, res) => {
    try {
        const { title, description, trainer, startTime, endTime, capacity } = req.body;

        const trainerUser = await User.findById(trainer);
        if (!trainerUser || trainerUser.role !== "trainer") {
            return res.status(400).json({ message: "Invalid trainer" });
        }

        if (!trainerUser.approved) {
            return res.status(400).json({ message: "Trainer is not approved yet" });
        }

        if (new Date(endTime) <= new Date(startTime)) {
            return res.status(400).json({ message: "endTime must be after startTime" });
        }

        const classSchedule = await ClassSchedule.create({
            title,
            description,
            trainer,
            startTime,
            endTime,
            capacity
        });

        res.status(201).json({
            message: "Class created successfully",
            classSchedule
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

const updateClass = async (req, res) => {
    try {
        const classSchedule = await ClassSchedule.findById(req.params.id);
        if (!classSchedule) {
            return res.status(404).json({ message: "Class not found" });
        }

        if (req.body.startTime && req.body.endTime) {
            if (new Date(req.body.endTime) <= new Date(req.body.startTime)) {
                return res.status(400).json({ message: "endTime must be after startTime" });
            }
        }

        Object.assign(classSchedule, req.body);
        await classSchedule.save();

        res.json({
            message: "Class updated successfully",
            classSchedule
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

const deleteClass = async (req, res) => {
    try {
        const classSchedule = await ClassSchedule.findById(req.params.id);
        if (!classSchedule) {
            return res.status(404).json({ message: "Class not found" });
        }

        await classSchedule.deleteOne();

        res.json({ message: "Class deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

const getAllClasses = async (req, res) => {
    try {
        const classes = await ClassSchedule.find()
            .populate("trainer", "name email")
            .populate("bookedMembers", "name email")
            .sort({ startTime: 1 });

        res.json({
            message: "Classes fetched successfully",
            classes
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

const sendClassReminders = async (req, res) => {
    try {
        const classSchedule = await ClassSchedule.findById(req.params.id)
            .populate("bookedMembers", "email name");

        if (!classSchedule) {
            return res.status(404).json({ message: "Class not found" });
        }

        const classTime = new Date(classSchedule.startTime).toLocaleString();
        await Promise.all(
            classSchedule.bookedMembers
                .filter((member) => member.email)
                .map((member) =>
                    sendEmail({
                        to: member.email,
                        subject: "Class reminder",
                        text: `Reminder: "${classSchedule.title}" starts at ${classTime}.`
                    })
                )
        );

        res.json({ message: "Class reminders sent successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

const bookClass = async (req, res) => {
    try {
        const classSchedule = await ClassSchedule.findById(req.params.id);
        if (!classSchedule) {
            return res.status(404).json({ message: "Class not found" });
        }

        const alreadyBooked = classSchedule.bookedMembers.some(
            (memberId) => memberId.toString() === req.user.id
        );

        if (alreadyBooked) {
            return res.status(400).json({ message: "Member already booked this class" });
        }

        if (classSchedule.bookedMembers.length >= classSchedule.capacity) {
            return res.status(400).json({ message: "Class is full" });
        }

        classSchedule.bookedMembers.push(req.user.id);
        await classSchedule.save();

        const member = await User.findById(req.user.id);
        if (member?.email) {
            const classTime = new Date(classSchedule.startTime).toLocaleString();
            await sendEmail({
                to: member.email,
                subject: "Class booking confirmation",
                text: `You booked "${classSchedule.title}" on ${classTime}.`
            });
        }

        res.json({
            message: "Class booked successfully",
            classSchedule
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    createClass,
    updateClass,
    deleteClass,
    getAllClasses,
    sendClassReminders,
    bookClass
};
