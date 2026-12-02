import React, { useCallback, useEffect, useState } from "react";
import { getPatients, createPatient, updatePatient, deletePatient } from "../api/patientApi";
import Modal from "../components/Modal";

const emptyForm = {
  name: "", gender: "MALE", age: "", weightKg: "", heightCm: "", phone: "", address: "",
};

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const load = useCallback((query = "") => {
    const value = query.trim();
    getPatients(value ? { search: value } : {}).then((res) => setPatients(res.data));
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setErrors({}); setShowForm(true); };
  const openEdit = (p) => {
    setForm({
      name: p.name || "", gender: p.gender || "MALE", age: p.age ?? "",
      weightKg: p.weightKg ?? "", heightCm: p.heightCm ?? "", phone: p.phone || "", address: p.address || "",
    });
    setEditingId(p.id);
    setErrors({});
    setShowForm(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      age: form.age === "" ? null : Number(form.age),
      weightKg: form.weightKg === "" ? null : Number(form.weightKg),
      heightCm: form.heightCm === "" ? null : Number(form.heightCm),
    };
    try {
      if (editingId) {
        await updatePatient(editingId, payload);
      } else {
        await createPatient(payload);
      }
      setShowForm(false);
      load(search);
    } catch (err) {
      setErrors(err.response?.data?.fieldErrors || { general: err.response?.data?.message || "Save failed" });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this patient? This cannot be undone.")) return;
    await deletePatient(id);
    load(search);
  };

  return (
    <div>
      <h1 className="page-title">Patients</h1>
      <div className="toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <input
          aria-label="Search patients by name, phone, or age"
          style={{ maxWidth: 360 }}
          placeholder="Search by name, phone, or age..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); load(e.target.value); }}
        />
        <button className="btn" onClick={openCreate}>+ New Patient</button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>ID</th><th>Name</th><th>Gender</th><th>Age</th><th>Phone</th><th>Address</th><th>Registered</th><th></th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.name}</td>
                <td>{p.gender}</td>
                <td>{p.age ?? "-"}</td>
                <td>{p.phone ?? "-"}</td>
                <td>{p.address ?? "-"}</td>
                <td>{p.registrationDate}</td>
                <td className="actions-cell">
                  <button className="btn small secondary" onClick={() => openEdit(p)}>Edit</button>
                  <button className="btn small danger" onClick={() => handleDelete(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {patients.length === 0 && (
              <tr><td colSpan="8" className="muted">No patients found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <Modal title={editingId ? "Edit Patient" : "New Patient"} onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit}>
            {errors.general && <div className="error-text">{errors.general}</div>}
            <div className="form-grid">
              <div className="full">
                <label>Name (नाव) *</label>
                <input name="name" value={form.name} onChange={handleChange} required />
                {errors.name && <div className="error-text">{errors.name}</div>}
              </div>
              <div>
                <label>Gender (लिंग)</label>
                <select name="gender" value={form.gender} onChange={handleChange}>
                  <option value="MALE">Male / पुरुष</option>
                  <option value="FEMALE">Female / स्त्री</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label>Age (वय)</label>
                <input type="number" name="age" value={form.age} onChange={handleChange} min="0" />
              </div>
              <div>
                <label>Weight kg (वजन)</label>
                <input type="number" step="0.1" name="weightKg" value={form.weightKg} onChange={handleChange} />
              </div>
              <div>
                <label>Height cm (उंची)</label>
                <input type="number" step="0.1" name="heightCm" value={form.heightCm} onChange={handleChange} />
              </div>
              <div>
                <label>Phone (फोन नं)</label>
                <input name="phone" value={form.phone} onChange={handleChange} />
              </div>
              <div className="full">
                <label>Address (पत्ता)</label>
                <textarea name="address" rows="2" value={form.address} onChange={handleChange} />
              </div>
            </div>
            <div style={{ marginTop: 16, textAlign: "right" }}>
              <button type="submit" className="btn">{editingId ? "Update" : "Save"}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
