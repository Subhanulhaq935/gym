const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

router.get("/protected", authMiddleware, (req, res) => {

    res.json({
        message: "Protected route accessed",
        user: req.user
    });

});

router.get(
    "/admin",
    authMiddleware,
    adminMiddleware,
    (req, res) => {

        res.json({
            message: "Welcome Admin"
        });

    });

module.exports = router;