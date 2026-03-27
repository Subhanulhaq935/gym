const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const validateRequest = require("../middleware/validateRequest");
const { adminValidators } = require("../validators/requestValidators");

const { getPendingTrainers, approveTrainer , getAllUsers , updateUser , deleteUser} = require("../controllers/adminController");

router.get(
    "/pending-trainers",
    authMiddleware,
    adminMiddleware,
    getPendingTrainers
);
router.patch(
    "/approve-trainer/:id",
    authMiddleware,
    adminMiddleware,
    adminValidators.approveTrainer,
    validateRequest,
    approveTrainer
);

router.get(
    "/users",
    authMiddleware,
    adminMiddleware,
    getAllUsers
);

router.put(
    "/users/:id",
    authMiddleware,
    adminMiddleware,
    adminValidators.updateUser,
    validateRequest,
    updateUser
);

router.delete(
    "/users/:id",
    authMiddleware,
    adminMiddleware,
    adminValidators.deleteUser,
    validateRequest,
    deleteUser
);

module.exports = router;