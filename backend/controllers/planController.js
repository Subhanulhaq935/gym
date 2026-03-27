const Plan = require("../models/Plan");
const User = require("../models/User");
const { sendEmail } = require("../services/emailService");

const createPlan = async (req, res) => {
    try {
        const { member, workoutPlan, dietPlan } = req.body;

        const memberUser = await User.findById(member);
        if (!memberUser) {
            return res.status(404).json({ message: "Member not found" });
        }

        if (memberUser.role !== "member") {
            return res.status(400).json({ message: "Selected user is not a member" });
        }

        const plan = new Plan({
            trainer: req.user.id,
            member: memberUser._id,
            workoutPlan,
            dietPlan
        });

        await plan.save();

        if (memberUser.email) {
            await sendEmail({
                to: memberUser.email,
                subject: "New workout and diet plan assigned",
                text: `Hi ${memberUser.name || "Member"}, your trainer has assigned a new plan.\n\nWorkout Plan: ${workoutPlan || "Not provided"}\nDiet Plan: ${dietPlan || "Not provided"}`
            });
        }

        res.status(201).json({
            message: "Plan created successfully",
            plan
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
};

const getMemberPlans = async (req , res) =>
{
    try{
        if (req.user.role !== "member") {
            return res.status(403).json({ message: "Only members can access member plans" });
        }
        const plans = await Plan.find({ member : req.user.id }).populate("trainer","name email");
        res.status(200).json({
            message: "Plans fetched successfully",
            plans
        });
    }
    catch(err){
        console.error(err);
        res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }    

}

const getTrainerPlans = async (req, res) => {
    try {
        if (req.user.role !== "trainer") {
            return res.status(403).json({ message: "Only trainers can access trainer plans" });
        }

        const plans = await Plan.find({ trainer: req.user.id })
            .populate("member", "name email");

        res.status(200).json({
            message: "Trainer plans fetched successfully",
            plans
        });

    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: "Server error"
        });
    }
};

const getAllMembers = async (req, res) => {
    try {
        if (req.user.role !== "trainer") {
            return res.status(403).json({ message: "Only trainers can access members list" });
        }

        const members = await User.find({ role: "member" }).select("_id name email");

        res.status(200).json({
            message: "Members fetched successfully",
            members
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

const updatePlan = async (req, res) => {
    try {
        if (req.user.role !== "trainer") {
            return res.status(403).json({ message: "Only trainers can update plans" });
        }
        const planId = req.params.id;
        const { workoutPlan, dietPlan } = req.body;

        // Find the plan
        const plan = await Plan.findById(planId);
        if (!plan) {
            return res.status(404).json({ message: "Plan not found" });
        }

        // Check if the logged-in trainer is the creator
        if (plan.trainer.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized to update this plan" });
        }

        // Update fields
        if (workoutPlan) plan.workoutPlan = workoutPlan;
        if (dietPlan) plan.dietPlan = dietPlan;

        await plan.save();

        res.status(200).json({
            message: "Plan updated successfully",
            plan
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

const deletePlan = async (req, res) => {
    try {
        if (req.user.role !== "trainer") {
            return res.status(403).json({ message: "Only trainers can delete plans" });
        }

        const planId = req.params.id;

        const plan = await Plan.findById(planId);

        if (!plan) {
            return res.status(404).json({
                message: "Plan not found"
            });
        }

        // Check trainer ownership
        if (plan.trainer.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Not authorized to delete this plan"
            });
        }

        await plan.deleteOne();

        res.status(200).json({
            message: "Plan deleted successfully"
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: "Server error"
        });

    }
};

module.exports = { createPlan , getMemberPlans , getTrainerPlans , getAllMembers , updatePlan , deletePlan };