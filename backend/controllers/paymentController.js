const Stripe = require("stripe");
const User = require("../models/User");
const Subscription = require("../models/Subscription");
const { sendEmail } = require("../services/emailService");

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const createCheckoutSession = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const amount = Number(req.body.amount);
        const currency = req.body.currency || "usd";
        const successUrl = req.body.successUrl || "http://localhost:3000/payment-success?session_id={CHECKOUT_SESSION_ID}";
        const cancelUrl = req.body.cancelUrl || "http://localhost:3000/payment-cancel";

        let customerId = user.stripeCustomerId;

        if (!customerId) {
            const customer = await stripe.customers.create({
                email: user.email,
                name: user.name
            });
            customerId = customer.id;
            user.stripeCustomerId = customerId;
            await user.save();
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            mode: "payment",
            customer: customerId,
            line_items: [
                {
                    price_data: {
                        currency,
                        product_data: {
                            name: "Gym Subscription"
                        },
                        unit_amount: amount
                    },
                    quantity: 1
                }
            ],
            success_url: successUrl,
            cancel_url: cancelUrl
        });

        const subscription = await Subscription.create({
            member: user._id,
            stripeCustomerId: customerId,
            stripeSessionId: session.id,
            amount,
            currency,
            status: "inactive"
        });

        res.status(201).json({
            message: "Checkout session created",
            sessionId: session.id,
            url: session.url,
            subscription
        });
    } catch (error) {
        res.status(500).json({
            message: "Payment session creation failed",
            error: error.message
        });
    }
};

const confirmCheckoutSuccess = async (req, res) => {
    try {
        const { sessionId } = req.body;
        const session = await stripe.checkout.sessions.retrieve(sessionId);

        const subscription = await Subscription.findOne({ stripeSessionId: sessionId });
        if (!subscription) {
            return res.status(404).json({ message: "Subscription not found" });
        }

        if (session.payment_status !== "paid") {
            subscription.status = "inactive";
            await subscription.save();
            return res.status(400).json({ message: "Payment not completed" });
        }

        subscription.status = "active";
        subscription.stripePaymentIntentId = session.payment_intent || "";
        await subscription.save();

        const member = await User.findById(subscription.member);
        if (member) {
            member.subscriptionStatus = "active";
            await member.save();
        }

        if (member?.email) {
            await sendEmail({
                to: member.email,
                subject: "Payment confirmation",
                text: "Your subscription payment was successful and your membership is now active."
            });
        }

        res.json({
            message: "Payment confirmed and subscription activated",
            subscription
        });
    } catch (error) {
        res.status(500).json({
            message: "Payment confirmation failed",
            error: error.message
        });
    }
};

const getMySubscription = async (req, res) => {
    try {
        const subscription = await Subscription.findOne({ member: req.user.id }).sort({ createdAt: -1 });

        res.json({
            message: "Subscription fetched successfully",
            subscription: subscription || null
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    createCheckoutSession,
    confirmCheckoutSuccess,
    getMySubscription
};
