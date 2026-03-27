import { useEffect, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { toast } from "react-toastify";
import api from "../api/client";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "");

const MemberDashboard = () => {
  const [plans, setPlans] = useState([]);
  const [classes, setClasses] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [amount, setAmount] = useState(1500);
  const [paying, setPaying] = useState(false);

  const loadData = async () => {
    try {
      const [plansRes, classesRes, attendanceRes, subRes] = await Promise.all([
        api.get("/plans/member"),
        api.get("/classes"),
        api.get("/attendance/me"),
        api.get("/payments/me"),
      ]);
      setPlans(plansRes.data.plans || []);
      setClasses(classesRes.data.classes || []);
      setAttendance(attendanceRes.data.attendance || []);
      setSubscription(subRes.data.subscription || null);
    } catch (error) {
      toast.error("Failed to load member dashboard");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const bookClass = async (id) => {
    try {
      await api.post(`/classes/${id}/book`);
      toast.success("Class booked");
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Booking failed");
    }
  };

  const startPayment = async () => {
    if (amount < 100) {
      toast.error("Amount must be at least 100 cents");
      return;
    }

    setPaying(true);
    try {
      const { data } = await api.post("/payments/checkout-session", {
        amount,
        currency: "usd",
        successUrl: `${window.location.origin}/member?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${window.location.origin}/member`,
      });

      if (data.url) {
        window.location.href = data.url;
        return;
      }

      const stripe = await stripePromise;
      if (!stripe) {
        toast.error("Stripe failed to initialize. Restart frontend and try again.");
        return;
      }

      if (!data.sessionId) {
        toast.error("Session ID missing from server response");
        return;
      }

      const result = await stripe.redirectToCheckout({ sessionId: data.sessionId });
      if (result?.error) {
        toast.error(result.error.message || "Stripe redirect failed");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Payment failed");
    } finally {
      setPaying(false);
    }
  };

  const confirmPayment = async () => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (!sessionId) return;
    try {
      await api.post("/payments/confirm-success", { sessionId });
      toast.success("Payment confirmed");
      window.history.replaceState({}, "", "/member");
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Payment confirmation failed");
    }
  };

  useEffect(() => {
    confirmPayment();
  }, []);

  return (
    <section className="container page-grid">
      <div className="card span-2">
        <h3>Assigned Plans</h3>
        {plans.length === 0 ? <p>No plans yet.</p> : plans.map((plan) => (
          <div className="row" key={plan._id}>
            <span>Trainer: {plan.trainer?.name} | Workout: {plan.workoutPlan || "N/A"} | Diet: {plan.dietPlan || "N/A"}</span>
          </div>
        ))}
      </div>

      <div className="card span-2">
        <h3>Available Classes</h3>
        {classes.map((classItem) => (
          <div className="row" key={classItem._id}>
            <span>{classItem.title} - {new Date(classItem.startTime).toLocaleString()}</span>
            <button className="btn btn-sm" onClick={() => bookClass(classItem._id)}>Book</button>
          </div>
        ))}
      </div>

      <div className="card">
        <h3>My Attendance</h3>
        {attendance.map((item) => (
          <div className="row" key={item._id}>
            <span>{item.classSchedule?.title}: {item.status}</span>
          </div>
        ))}
      </div>

      <div className="card">
        <h3>Subscription Payment</h3>
        <p>Status: <strong>{subscription?.status || "inactive"}</strong></p>
        <label>Amount (cents)</label>
        <input type="number" min="100" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
        <button className="btn" onClick={startPayment} disabled={paying}>
          {paying ? "Redirecting..." : "Pay with Stripe"}
        </button>
      </div>
    </section>
  );
};

export default MemberDashboard;
