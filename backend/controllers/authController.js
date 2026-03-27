const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const signup = async (req , res) => {
    try{
        const {name , email , password , role , phone} = req.body;

        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(400).json({message : "User already exists"});
        }

        const hashPassword = await bcrypt.hash(password , 10);

        const user = new User({
            name,
            email,
            password : hashPassword,
            role: role || "member",
            phone
        });

        await user.save();
        const safeUser = user.toObject();
        delete safeUser.password;
        res.status(201).json({
            message : "User created successfully",
            user: safeUser
        })
    }
    catch(err){
        res.status(500).json({
            message : "Server error"
        })
    }
};

const login = async (req , res) => {
    try{
        const {email , password} = req.body;

        const user = await User.findOne({email});
        if(!user){
            return res.status(400).json({message : "Invalid credentials"});
        }

        const isMatch = await bcrypt.compare(password , user.password);
        if(!isMatch){
            return res.status(400).json({message : "Invalid credentials"});
        }

        if(user.role == "trainer" && !user.approved){
            return res.status(400).json({message : "Your account is not approved yet"});
        }

        const token = jwt.sign({id : user._id , role : user.role} , process.env.JWT_SECRET , {expiresIn : "1d"});
        const safeUser = user.toObject();
        delete safeUser.password;
        res.status(200).json({
            message : "Login successful",
            user: safeUser,
            token
        })
    }
    catch(err){
        res.status(500).json({
            message : "Server error"
        })
    }
};

module.exports = {
    signup , login
}