const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const memberMiddleware = require("../middleware/memberMiddleware");
const validateRequest = require("../middleware/validateRequest");
const { classValidators } = require("../validators/requestValidators");
const {
    createClass,
    updateClass,
    deleteClass,
    getAllClasses,
    sendClassReminders,
    bookClass
} = require("../controllers/classController");

router.post("/", authMiddleware, adminMiddleware, classValidators.create, validateRequest, createClass);
router.put("/:id", authMiddleware, adminMiddleware, classValidators.update, validateRequest, updateClass);
router.delete("/:id", authMiddleware, adminMiddleware, classValidators.idParam, validateRequest, deleteClass);
router.get("/", authMiddleware, getAllClasses);
router.post("/:id/book", authMiddleware, memberMiddleware, classValidators.idParam, validateRequest, bookClass);
router.post("/:id/remind", authMiddleware, adminMiddleware, classValidators.idParam, validateRequest, sendClassReminders);

module.exports = router;
