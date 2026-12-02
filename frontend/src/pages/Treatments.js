import React, { useEffect, useState } from "react";
import { getTreatments, createTreatment, updateTreatment, deleteTreatment } from "../api/treatmentApi";
import Modal from "../components/Modal";

const emptyForm = { name: "", nameMarathi: "", description: "", defaultRate: "", active: true };

export default function Treatments() {
  const [treatments, setTreatments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const load = () => getTreatments(false).then((res) => setTreatments(res.data));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setErrors({}); setShowForm(true); };
  const openEdit = (t) => {
    setForm({
      name: t.name, nameMarathi: t.nameMarathi || "", description: t.description || "",
      defaultRate: t.defaultRate ?? "", active: t.active,
    });
    setEditingId(t.id); setErrors({}); setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, defaultRate: form.defaultRate === "" ? null : Number(form.defaultRate) };
    try {
      if (editingId) await updateTreatment(editingId, payload);
      else await createTreatment(payload);
      setShowForm(false);
      load();
    } catch (err) {
      setErrors({ general: err.response?.data?.message || "Save failed" });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this treatment type?")) return;
    await deleteTreatment(id);
    load();
  };

  return (
    <div>
      <h1 className="page-title">Panchakarma Treatment Master</h1>
      <div className="toolbar">
        <div className="muted">Master list of treatments (पंचकर्म तपशील) used when booking a patient.</div>
        <button className="btn" onClick={openCreate}>+ New Treatment</button>
      </div>
      <div className="card">
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Marathi</th><th>Default Rate</th><th>Active</th><th></th></tr></thead>
          <tbody>
            {treatments.map((t) => (
              <tr key={t.id}>
                <td>{t.id}</td><td>{t.name}</td><td>{t.nameMarathi}</td>
                <td>{t.defaultRate != null ? `₹${t.defaultRate}` : "-"}</td>
                <td>{t.active ? "Yes" : "No"}</td>
                <td className="actions-cell">
                  <button className="btn small secondary" onClick={() => openEdit(t)}>Edit</button>
                  <button className="btn small danger" onClick={() => handleDelete(t.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <Modal title={editingId ? "Edit Treatment" : "New Treatment"} onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit}>
            {errors.general && <div className="error-text">{errors.general}</div>}
            <label>Name *</label>
            <input name="name" value={form.name} onChange={handleChange} required />
            <label>Marathi Name</label>
            <input name="nameMarathi" value={form.nameMarathi} onChange={handleChange} />
            <label>Description</label>
            <textarea name="description" rows="2" value={form.description} onChange={handleChange} />
            <label>Default Rate (₹ per day)</label>
            <input type="number" step="0.01" name="defaultRate" value={form.defaultRate} onChange={handleChange} />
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
