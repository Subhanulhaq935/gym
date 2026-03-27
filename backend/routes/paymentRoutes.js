const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const memberMiddleware = require("../middleware/memberMiddleware");
const validateRequest = require("../middleware/validateRequest");
const { paymentValidators } = require("../validators/requestValidators");
const {
    createCheckoutSession,
    confirmCheckoutSuccess,
    getMySubscription
} = require("../controllers/paymentController");

router.post(
    "/checkout-session",
    authMiddleware,
    memberMiddleware,
    paymentValidators.createCheckout,
    validateRequest,
    createCheckoutSession
);

router.post(
    "/confirm-success",
    authMiddleware,
    memberMiddleware,
    paymentValidators.confirm,
    validateRequest,
    confirmCheckoutSuccess
);

router.get("/me", authMiddleware, memberMiddleware, getMySubscription);

module.exports = router;
