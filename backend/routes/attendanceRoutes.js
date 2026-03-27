const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const trainerMiddleware = require("../middleware/trainerMiddleware");
const validateRequest = require("../middleware/validateRequest");
const { attendanceValidators, classValidators } = require("../validators/requestValidators");
const {
    markAttendance,
    getMyAttendance,
    getClassAttendance
} = require("../controllers/attendanceController");

router.post("/mark", authMiddleware, trainerMiddleware, attendanceValidators.mark, validateRequest, markAttendance);
router.get("/me", authMiddleware, getMyAttendance);
router.get("/class/:id", authMiddleware, classValidators.idParam, validateRequest, getClassAttendance);

module.exports = router;
