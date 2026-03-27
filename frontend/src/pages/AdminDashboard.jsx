import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../api/client";

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [pendingTrainers, setPendingTrainers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [classForm, setClassForm] = useState({
    title: "",
    description: "",
    trainer: "",
    startTime: "",
    endTime: "",
    capacity: 20,
  });
  const [editingClass, setEditingClass] = useState(null);
  const [editClassForm, setEditClassForm] = useState({
    title: "",
    description: "",
    trainer: "",
    startTime: "",
    endTime: "",
    capacity: 20,
  });

  const loadData = async () => {
    try {
      const [usersRes, pendingRes, classesRes] = await Promise.all([
        api.get("/admin/users"),
        api.get("/admin/pending-trainers"),
        api.get("/classes"),
      ]);
      setUsers(usersRes.data.users || []);
      setPendingTrainers(pendingRes.data || []);
      setClasses(classesRes.data.classes || []);
    } catch (error) {
      toast.error("Failed to load admin dashboard");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApproveTrainer = async (trainerId) => {
    try {
      await api.patch(`/admin/approve-trainer/${trainerId}`);
      toast.success("Trainer approved");
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Approval failed");
    }
  };

  const createClass = async (event) => {
    event.preventDefault();
    try {
      await api.post("/classes", classForm);
      toast.success("Class created");
      setClassForm({
        title: "",
        description: "",
        trainer: "",
        startTime: "",
        endTime: "",
        capacity: 20,
      });
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Class creation failed");
    }
  };

  const deleteClass = async (id) => {
    try {
      await api.delete(`/classes/${id}`);
      toast.success("Class deleted");
      loadData();
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  const openEditModal = (classItem) => {
    setEditingClass(classItem);
    setEditClassForm({
      title: classItem.title || "",
      description: classItem.description || "",
      trainer: classItem.trainer?._id || "",
      startTime: classItem.startTime ? new Date(classItem.startTime).toISOString().slice(0, 16) : "",
      endTime: classItem.endTime ? new Date(classItem.endTime).toISOString().slice(0, 16) : "",
      capacity: classItem.capacity || 20,
    });
  };

  const closeEditModal = () => {
    setEditingClass(null);
  };

  const updateClass = async (event) => {
    event.preventDefault();
    if (!editingClass?._id) return;
    try {
      await api.put(`/classes/${editingClass._id}`, editClassForm);
      toast.success("Class updated");
      closeEditModal();
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    }
  };

  const updateUser = async (user) => {
    const name = window.prompt("Update name", user.name || "");
    const phone = window.prompt("Update phone", user.phone || "");
    if (name === null && phone === null) return;
    try {
      await api.put(`/admin/users/${user._id}`, {
        name: name ?? user.name,
        phone: phone ?? user.phone,
      });
      toast.success("User updated");
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "User update failed");
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success("User deleted");
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "User delete failed");
    }
  };

  return (
    <section className="container page-grid">
      <div className="card">
        <h3>Pending Trainers</h3>
        {pendingTrainers.length === 0 ? (
          <p>No pending trainers.</p>
        ) : (
          pendingTrainers.map((trainer) => (
            <div key={trainer._id} className="row">
              <span>{trainer.name} ({trainer.email})</span>
              <button className="btn btn-sm" onClick={() => handleApproveTrainer(trainer._id)}>
                Approve
              </button>
            </div>
          ))
        )}
      </div>

      <div className="card">
        <h3>Create Class</h3>
        <form className="grid" onSubmit={createClass}>
          <input placeholder="Title" value={classForm.title} onChange={(e) => setClassForm((p) => ({ ...p, title: e.target.value }))} required />
          <input placeholder="Description" value={classForm.description} onChange={(e) => setClassForm((p) => ({ ...p, description: e.target.value }))} />
          <select value={classForm.trainer} onChange={(e) => setClassForm((p) => ({ ...p, trainer: e.target.value }))} required>
            <option value="">Select trainer</option>
            {users.filter((u) => u.role === "trainer" && u.approved).map((trainer) => (
              <option key={trainer._id} value={trainer._id}>{trainer.name}</option>
            ))}
          </select>
          <input type="datetime-local" value={classForm.startTime} onChange={(e) => setClassForm((p) => ({ ...p, startTime: e.target.value }))} required />
          <input type="datetime-local" value={classForm.endTime} onChange={(e) => setClassForm((p) => ({ ...p, endTime: e.target.value }))} required />
          <input type="number" min="1" value={classForm.capacity} onChange={(e) => setClassForm((p) => ({ ...p, capacity: Number(e.target.value) }))} required />
          <button className="btn">Create</button>
        </form>
      </div>

      <div className="card span-2">
        <h3>All Users</h3>
        {users.map((user) => (
          <div className="row" key={user._id}>
            <span>{user.name} - {user.role} - {user.email}</span>
            <div className="actions">
              <button className="btn btn-sm" onClick={() => updateUser(user)}>Edit</button>
              <button className="btn btn-outline btn-sm" onClick={() => deleteUser(user._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      <div className="card span-2">
        <h3>All Classes</h3>
        {classes.map((classItem) => (
          <div className="row" key={classItem._id}>
            <span>{classItem.title} ({new Date(classItem.startTime).toLocaleString()})</span>
            <div className="actions">
              <button className="btn btn-sm" onClick={() => openEditModal(classItem)}>Edit</button>
              <button className="btn btn-outline btn-sm" onClick={() => deleteClass(classItem._id)}>Delete</button>
              <button className="btn btn-sm" onClick={() => api.post(`/classes/${classItem._id}/remind`).then(() => toast.success("Reminder sent")).catch(() => toast.error("Reminder failed"))}>Remind</button>
            </div>
          </div>
        ))}
      </div>

      {editingClass && (
        <div className="modal-overlay" onClick={closeEditModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Edit Class</h3>
            <form className="grid" onSubmit={updateClass}>
              <input placeholder="Title" value={editClassForm.title} onChange={(e) => setEditClassForm((p) => ({ ...p, title: e.target.value }))} required />
              <input placeholder="Description" value={editClassForm.description} onChange={(e) => setEditClassForm((p) => ({ ...p, description: e.target.value }))} />
              <select value={editClassForm.trainer} onChange={(e) => setEditClassForm((p) => ({ ...p, trainer: e.target.value }))} required>
                <option value="">Select trainer</option>
                {users.filter((u) => u.role === "trainer" && u.approved).map((trainer) => (
                  <option key={trainer._id} value={trainer._id}>{trainer.name}</option>
                ))}
              </select>
              <input type="datetime-local" value={editClassForm.startTime} onChange={(e) => setEditClassForm((p) => ({ ...p, startTime: e.target.value }))} required />
              <input type="datetime-local" value={editClassForm.endTime} onChange={(e) => setEditClassForm((p) => ({ ...p, endTime: e.target.value }))} required />
              <input type="number" min="1" value={editClassForm.capacity} onChange={(e) => setEditClassForm((p) => ({ ...p, capacity: Number(e.target.value) }))} required />
              <div className="actions">
                <button className="btn" type="submit">Save</button>
                <button className="btn btn-outline" type="button" onClick={closeEditModal}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

export default AdminDashboard;
