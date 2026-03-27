const { body, param, query } = require("express-validator");

const authValidators = {
    signup: [
        body("name").trim().notEmpty().withMessage("Name is required"),
        body("email").isEmail().withMessage("Valid email is required"),
        body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
        body("role").optional().isIn(["admin", "trainer", "member"]).withMessage("Invalid role"),
        body("phone").optional().isString().withMessage("Phone must be text")
    ],
    login: [
        body("email").isEmail().withMessage("Valid email is required"),
        body("password").notEmpty().withMessage("Password is required")
    ]
};

const commonValidators = {
    mongoIdParam: (name = "id") => param(name).isMongoId().withMessage(`Invalid ${name}`),
    amount: body("amount").isInt({ min: 100 }).withMessage("Amount must be at least 100 cents"),
    dateQuery: query("date").optional().isISO8601().withMessage("Date must be ISO format")
};

const planValidators = {
    create: [
        body("member").isMongoId().withMessage("Valid member id is required"),
        body("workoutPlan").optional().isString().withMessage("workoutPlan must be text"),
        body("dietPlan").optional().isString().withMessage("dietPlan must be text")
    ],
    update: [
        commonValidators.mongoIdParam("id"),
        body("workoutPlan").optional().isString().withMessage("workoutPlan must be text"),
        body("dietPlan").optional().isString().withMessage("dietPlan must be text")
    ]
};

const adminValidators = {
    approveTrainer: [commonValidators.mongoIdParam("id")],
    updateUser: [
        commonValidators.mongoIdParam("id"),
        body("name").optional().isString().withMessage("name must be text"),
        body("email").optional().isEmail().withMessage("email must be valid"),
        body("phone").optional().isString().withMessage("phone must be text")
    ],
    deleteUser: [commonValidators.mongoIdParam("id")]
};

const classValidators = {
    create: [
        body("title").trim().notEmpty().withMessage("title is required"),
        body("description").optional().isString().withMessage("description must be text"),
        body("trainer").isMongoId().withMessage("trainer id is required"),
        body("startTime").isISO8601().withMessage("startTime must be valid datetime"),
        body("endTime").isISO8601().withMessage("endTime must be valid datetime"),
        body("capacity").optional().isInt({ min: 1 }).withMessage("capacity must be >= 1")
    ],
    update: [
        commonValidators.mongoIdParam("id"),
        body("title").optional().isString().withMessage("title must be text"),
        body("description").optional().isString().withMessage("description must be text"),
        body("trainer").optional().isMongoId().withMessage("trainer must be valid id"),
        body("startTime").optional().isISO8601().withMessage("startTime must be valid datetime"),
        body("endTime").optional().isISO8601().withMessage("endTime must be valid datetime"),
        body("capacity").optional().isInt({ min: 1 }).withMessage("capacity must be >= 1")
    ],
    idParam: [commonValidators.mongoIdParam("id")]
};

const attendanceValidators = {
    mark: [
        body("classSchedule").isMongoId().withMessage("classSchedule id is required"),
        body("member").isMongoId().withMessage("member id is required"),
        body("status").optional().isIn(["present", "absent"]).withMessage("Invalid status"),
        body("date").optional().isISO8601().withMessage("date must be ISO format")
    ]
};

const paymentValidators = {
    createCheckout: [commonValidators.amount],
    confirm: [
        body("sessionId").notEmpty().withMessage("sessionId is required")
    ]
};

module.exports = {
    authValidators,
    planValidators,
    adminValidators,
    classValidators,
    attendanceValidators,
    paymentValidators,
    commonValidators
};
