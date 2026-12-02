import React, { useCallback, useEffect, useState } from "react";
import { getDoctors, createDoctor, updateDoctor, deleteDoctor } from "../api/doctorApi";
import Modal from "../components/Modal";

const emptyForm = { name: "", qualification: "", specialization: "", phone: "" };

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const load = useCallback((query = "") => getDoctors(query.trim() ? { search: query.trim() } : {}).then((res) => setDoctors(res.data)), []);
  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setErrors({}); setShowForm(true); };
  const openEdit = (d) => {
    setForm({ name: d.name || "", qualification: d.qualification || "", specialization: d.specialization || "", phone: d.phone || "" });
    setEditingId(d.id); setErrors({}); setShowForm(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) await updateDoctor(editingId, form);
      else await createDoctor(form);
      setShowForm(false);
      load(search);
    } catch (err) {
      setErrors(err.response?.data?.fieldErrors || { general: err.response?.data?.message || "Save failed" });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this doctor?")) return;
    await deleteDoctor(id);
    load(search);
  };

  return (
    <div>
      <h1 className="page-title">Doctors</h1>
      <div className="toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <input
          aria-label="Search doctors by name or phone number"
          style={{ maxWidth: 340 }}
          placeholder="Search by name or phone..."
          type="search"
          value={search}
          onChange={(e) => { setSearch(e.target.value); load(e.target.value); }}
        />
        <button className="btn" onClick={openCreate}>+ New Doctor</button>
      </div>
      <div className="card">
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Qualification</th><th>Specialization</th><th>Phone</th><th></th></tr></thead>
          <tbody>
            {doctors.map((d) => (
              <tr key={d.id}>
                <td>{d.id}</td><td>{d.name}</td><td>{d.qualification}</td><td>{d.specialization}</td><td>{d.phone}</td>
                <td className="actions-cell">
                  <button className="btn small secondary" onClick={() => openEdit(d)}>Edit</button>
                  <button className="btn small danger" onClick={() => handleDelete(d.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {doctors.length === 0 && <tr><td colSpan="6" className="muted">No doctors found.</td></tr>}
          </tbody>
        </table>
      </div>

      {showForm && (
        <Modal title={editingId ? "Edit Doctor" : "New Doctor"} onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit}>
            {errors.general && <div className="error-text">{errors.general}</div>}
            <label>Name *</label>
            <input name="name" value={form.name} onChange={handleChange} required />
            {errors.name && <div className="error-text">{errors.name}</div>}
            <label>Qualification (e.g. BAMS, MD Ayurved)</label>
            <input name="qualification" value={form.qualification} onChange={handleChange} />
            <label>Specialization</label>
            <input name="specialization" value={form.specialization} onChange={handleChange} />
            <label>Phone</label>
            <input name="phone" value={form.phone} onChange={handleChange} />
            <div style={{ marginTop: 16, textAlign: "right" }}>
              <button type="submit" className="btn">{editingId ? "Update" : "Save"}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
