import React, { useEffect, useState } from "react";
import { getRooms, createRoom, updateRoom, deleteRoom } from "../api/roomApi";
import Modal from "../components/Modal";

const emptyForm = { roomType: "SPECIAL", ratePerDay: "", active: true };

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const load = () => getRooms().then((res) => setRooms(res.data));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setErrors({}); setShowForm(true); };
  const openEdit = (r) => {
    setForm({ roomType: r.roomType, ratePerDay: r.ratePerDay ?? "", active: r.active });
    setEditingId(r.id); setErrors({}); setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, ratePerDay: Number(form.ratePerDay) };
    try {
      if (editingId) await updateRoom(editingId, payload);
      else await createRoom(payload);
      setShowForm(false);
      load();
    } catch (err) {
      setErrors({ general: err.response?.data?.message || "Save failed" });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this room type?")) return;
    await deleteRoom(id);
    load();
  };

  const label = { SPECIAL: "स्पेशल (Special)", SEMI_SPECIAL: "सेमी स्पेशल (Semi Special)", GENERAL_WARD: "जनरल वार्ड (General Ward)" };

  return (
    <div>
      <h1 className="page-title">Room Master (रुम तपशील)</h1>
      <div className="toolbar">
        <div />
        <button className="btn" onClick={openCreate}>+ New Room Type</button>
      </div>
      <div className="card">
        <table>
          <thead><tr><th>ID</th><th>Room Type</th><th>Rate / Day</th><th>Active</th><th></th></tr></thead>
          <tbody>
            {rooms.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td><td>{label[r.roomType] || r.roomType}</td><td>₹{r.ratePerDay}</td>
                <td>{r.active ? "Yes" : "No"}</td>
                <td className="actions-cell">
                  <button className="btn small secondary" onClick={() => openEdit(r)}>Edit</button>
                  <button className="btn small danger" onClick={() => handleDelete(r.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <Modal title={editingId ? "Edit Room" : "New Room"} onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit}>
            {errors.general && <div className="error-text">{errors.general}</div>}
            <label>Room Type *</label>
            <select name="roomType" value={form.roomType} onChange={handleChange}>
              <option value="SPECIAL">स्पेशल (Special)</option>
              <option value="SEMI_SPECIAL">सेमी स्पेशल (Semi Special)</option>
              <option value="GENERAL_WARD">जनरल वार्ड (General Ward)</option>
            </select>
            <label>Rate per Day (₹) *</label>
            <input type="number" step="0.01" name="ratePerDay" value={form.ratePerDay} onChange={handleChange} required />
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" style={{ width: "auto" }} name="active" checked={form.active} onChange={handleChange} /> Active
            </label>
            <div style={{ marginTop: 16, textAlign: "right" }}>
              <button type="submit" className="btn">{editingId ? "Update" : "Save"}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
