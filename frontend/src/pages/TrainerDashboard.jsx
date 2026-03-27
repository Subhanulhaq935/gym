import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const TrainerDashboard = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [classes, setClasses] = useState([]);
  const [members, setMembers] = useState([]);
  const [attendanceClassId, setAttendanceClassId] = useState("");
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [planForm, setPlanForm] = useState({ member: "", workoutPlan: "", dietPlan: "" });

  const loadData = async () => {
    try {
      const [plansRes, classesRes, usersRes] = await Promise.all([
        api.get("/plans/trainer"),
        api.get("/classes"),
        api.get("/plans/members"),
      ]);
      setPlans(plansRes.data.plans || []);
      setClasses(classesRes.data.classes || []);
      setMembers(usersRes.data.members || []);
    } catch (error) {
      toast.error("Failed to load trainer dashboard");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const ownMembers = useMemo(() => {
    const map = new Map();
    plans.forEach((plan) => {
      if (plan.member?._id) map.set(plan.member._id, plan.member);
    });
    return Array.from(map.values());
  }, [plans]);

  const myClasses = useMemo(
    () => classes.filter((classItem) => classItem.trainer?._id === user?._id),
    [classes, user?._id]
  );

  const createPlan = async (event) => {
    event.preventDefault();
    try {
      await api.post("/plans/create", planForm);
      toast.success("Plan created");
      setPlanForm({ member: "", workoutPlan: "", dietPlan: "" });
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Plan creation failed");
    }
  };

  const deletePlan = async (id) => {
    try {
      await api.delete(`/plans/${id}`);
      toast.success("Plan deleted");
      loadData();
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  const updatePlan = async (plan) => {
    const workoutPlan = window.prompt("Update workout plan", plan.workoutPlan || "");
    const dietPlan = window.prompt("Update diet plan", plan.dietPlan || "");
    if (workoutPlan === null && dietPlan === null) return;
    try {
      await api.put(`/plans/${plan._id}`, {
        workoutPlan: workoutPlan ?? plan.workoutPlan,
        dietPlan: dietPlan ?? plan.dietPlan,
      });
      toast.success("Plan updated");
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    }
  };

  const fetchClassAttendance = async () => {
    if (!attendanceClassId) return;
    try {
      const { data } = await api.get(`/attendance/class/${attendanceClassId}`);
      setAttendanceRecords(data.attendance || []);
    } catch (error) {
      toast.error("Attendance fetch failed");
    }
  };

  const isSameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const isMarkedToday = (memberId) => {
    const today = new Date();
    return attendanceRecords.some((record) => {
      const recordMemberId = record.member?._id || record.member;
      if (String(recordMemberId) !== String(memberId)) return false;
      if (!record.date) return true;
      return isSameDay(new Date(record.date), today);
    });
  };

  const markAttendance = async (memberId) => {
    try {
      await api.post("/attendance/mark", {
        classSchedule: attendanceClassId,
        member: memberId,
        status: "present",
        date: new Date().toISOString().slice(0, 10)
      });
      toast.success("Attendance marked");
      fetchClassAttendance();
    } catch (error) {
      toast.error(error.response?.data?.message || "Attendance failed");
    }
  };

  return (
    <section className="container page-grid">
      <div className="card">
        <h3>Create Plan</h3>
        <form className="grid" onSubmit={createPlan}>
          <select
            value={planForm.member}
            onChange={(e) => setPlanForm((p) => ({ ...p, member: e.target.value }))}
            required
          >
            <option value="">Select member</option>
            {members.map((member) => (
              <option key={member._id} value={member._id}>
                {member.name} ({member.email})
              </option>
            ))}
          </select>
          <textarea placeholder="Workout plan" value={planForm.workoutPlan} onChange={(e) => setPlanForm((p) => ({ ...p, workoutPlan: e.target.value }))} />
          <textarea placeholder="Diet plan" value={planForm.dietPlan} onChange={(e) => setPlanForm((p) => ({ ...p, dietPlan: e.target.value }))} />
          <button className="btn">Save Plan</button>
        </form>
      </div>

      <div className="card">
        <h3>Own Members</h3>
        {ownMembers.length === 0 ? <p>No members assigned yet.</p> : ownMembers.map((member) => (
          <div key={member._id} className="row">
            <span>{member.name} ({member.email})</span>
          </div>
        ))}
      </div>

      <div className="card span-2">
        <h3>My Plans</h3>
        {plans.map((plan) => (
          <div key={plan._id} className="row">
            <span>{plan.member?.name} - Workout: {plan.workoutPlan || "N/A"} - Diet: {plan.dietPlan || "N/A"}</span>
            <div className="actions">
              <button className="btn btn-sm" onClick={() => updatePlan(plan)}>Update</button>
              <button className="btn btn-outline btn-sm" onClick={() => deletePlan(plan._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      <div className="card span-2">
        <h3>Attendance</h3>
        <div className="row">
          <select value={attendanceClassId} onChange={(e) => setAttendanceClassId(e.target.value)}>
            <option value="">Select class</option>
            {classes.map((classItem) => (
              <option key={classItem._id} value={classItem._id}>{classItem.title}</option>
            ))}
          </select>
          <button className="btn btn-sm" onClick={fetchClassAttendance}>Load</button>
        </div>
        {attendanceRecords.map((record) => (
          <div key={record._id} className="row">
            <span>{record.member?.name} - {record.status}</span>
          </div>
        ))}
        {ownMembers.map((member) => (
          <div key={member._id} className="row">
            <span>{member.name}</span>
            {attendanceClassId && isMarkedToday(member._id) ? (
              <span className="chip">Marked</span>
            ) : (
              <button
                className="btn btn-sm"
                onClick={() => markAttendance(member._id)}
                disabled={!attendanceClassId}
              >
                Mark Present
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="card span-2">
        <h3>My Assigned Classes</h3>
        {myClasses.length === 0 ? (
          <p>No classes assigned yet.</p>
        ) : (
          myClasses.map((classItem) => (
            <div key={classItem._id} className="class-block">
              <div className="row">
                <span>
                  {classItem.title} - {new Date(classItem.startTime).toLocaleString()} - Capacity: {classItem.capacity}
                </span>
                <span>
                  Booked: {classItem.bookedMembers?.length || 0}
                </span>
              </div>
              <div className="booked-list">
                {(classItem.bookedMembers || []).length === 0 ? (
                  <p>No member booked yet.</p>
                ) : (
                  classItem.bookedMembers.map((member) => (
                    <div key={member._id} className="row">
                      <span>{member.name} ({member.email})</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default TrainerDashboard;
