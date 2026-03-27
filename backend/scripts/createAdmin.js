require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");
const bcrypt = require("bcrypt");

const connectDB = require("../config/db");
connectDB();

const createAdmin = async() => {
    try{
        const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);

        const admin = new User({
            name : "Admin",
            email : process.env.ADMIN_EMAIL,
            password : hashedPassword,
            role : "admin",
            approved : true
        });
    
        await admin.save();
        console.log("Admin created");

        process.exit();
        
    }
    catch(err){
        console.log(err);
        process.exit(1);
    }
};

createAdmin();