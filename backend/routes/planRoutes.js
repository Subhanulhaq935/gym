const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const trainerMiddleware = require("../middleware/trainerMiddleware");
const validateRequest = require("../middleware/validateRequest");
const { planValidators, commonValidators } = require("../validators/requestValidators");

const { createPlan , getMemberPlans , getTrainerPlans , getAllMembers , updatePlan , deletePlan} = require("../controllers/planController");


router.post(
    "/create",
    authMiddleware,
    trainerMiddleware,
    planValidators.create,
    validateRequest,
    createPlan
);

router.get(
    "/member",
    authMiddleware,
    getMemberPlans
);

router.get(
    "/trainer",
    authMiddleware,
    getTrainerPlans
);

router.get(
    "/members",
    authMiddleware,
    trainerMiddleware,
    getAllMembers
);

router.put(
    "/:id",
    authMiddleware,
    planValidators.update,
    validateRequest,
    updatePlan
);

router.delete(
    "/:id",
    authMiddleware,
    commonValidators.mongoIdParam("id"),
    validateRequest,
    deletePlan
);

module.exports = router;