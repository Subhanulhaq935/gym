const User = require("../models/User");
const { sendEmail } = require("../services/emailService");

// Admin should see all the users

const getAllUsers = async (req, res) => {
    try {

        const users = await User.find().select("-password");

        res.status(200).json({
            message: "Users fetched successfully",
            users
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: "Server error"
        });

    }
};

// GET pending trainers

const getPendingTrainers = async (req , res) => {
    try{
        const trainers = await User.find({
            role: "trainer",
            approved: false
        }).select("-password");

        res.json(trainers);
    }
    catch(err){
        res.status(500).json({
            message : "Server error"
        })
    }
};

// Approve trainer

const approveTrainer = async (req , res) => {
    try{
        const trainerid = req.params.id;

        const trainer = await User.findById(trainerid);

        if(!trainer){
            return res.status(404).json({
                message : "Trainer not found"
            })
        }

        trainer.approved = true;

        await trainer.save();
        if (trainer.email) {
            await sendEmail({
                to: trainer.email,
                subject: "Trainer approval update",
                text: "Your trainer account is now approved. You can log in and access trainer features."
            });
        }

        res.json({
            message : "Trainer approved successfully"
        });
    }
    catch(err){
        res.status(500).json({
            message : "Server error"
        })
    }
};

const updateUser = async (req , res) => {
    try{
        const userId = req.params.id;   
        const {name , email , phone} = req.body;

        const user = await User.findById(userId);

        if(!user){
            return res.status(404).json({
                message : "User not found"
            })
        }

        if (name) user.name = name;
        if (email) user.email = email;
        if (phone) user.phone = phone;

        await user.save();

        res.json({
            message : "User updated successfully",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                approved: user.approved
            }
        });
    }
    catch(err){
        res.status(500).json({
            message : "Server error"
        })
    }
};

const deleteUser = async (req, res) => {
    try {

        const userId = req.params.id;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        await user.deleteOne();

        res.json({
            message: "User deleted successfully"
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: "Server error"
        });

    }
};

module.exports = {
    getPendingTrainers,
    approveTrainer,
    getAllUsers,
    updateUser,
    deleteUser
}