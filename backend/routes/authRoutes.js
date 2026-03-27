const express = require("express");
const router = express.Router();

const { signup , login } = require("../controllers/authController");
const validateRequest = require("../middleware/validateRequest");
const { authValidators } = require("../validators/requestValidators");

router.post("/signup", authValidators.signup, validateRequest, signup);
router.post("/login", authValidators.login, validateRequest, login);

module.exports = router;