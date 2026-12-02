import React, { useEffect, useState, useMemo } from "react";
import { getBookings, createBooking, updateBooking, updateBookingStatus, deleteBooking } from "../api/bookingApi";
import { getPatients } from "../api/patientApi";
import { getTreatments } from "../api/treatmentApi";
import { getRooms } from "../api/roomApi";
import Modal from "../components/Modal";

const emptyLine = () => ({ treatmentId: "", days: 1, amount: "" });

const emptyForm = {
  patientId: "", bookingDate: new Date().toISOString().slice(0, 10),
  roomId: "", roomDays: "", meal: "", details: [emptyLine()],
};

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [patients, setPatients] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [viewing, setViewing] = useState(null);

  const load = () => getBookings().then((res) => setBookings(res.data));

  useEffect(() => {
    load();
    getPatients().then((res) => setPatients(res.data));
    getTreatments(true).then((res) => setTreatments(res.data));
    getRooms().then((res) => setRooms(res.data));
  }, []);

  const treatmentById = (id) => treatments.find((t) => t.id === Number(id));
  const roomById = (id) => rooms.find((r) => r.id === Number(id));

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setErrors({}); setShowForm(true); };

  const openEdit = (b) => {
    setForm({
      patientId: b.patient?.id || "",
      bookingDate: b.bookingDate || new Date().toISOString().slice(0, 10),
      roomId: b.room?.id || "",
      roomDays: b.roomDays ?? "",
      meal: b.meal || "",
      details: (b.details || []).map((d) => ({
        treatmentId: d.treatment?.id || "", days: d.days, amount: d.amount,
      })),
    });
    if ((b.details || []).length === 0) setForm((f) => ({ ...f, details: [emptyLine()] }));
    setEditingId(b.id);
    setErrors({});
    setShowForm(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleLineChange = (idx, field, value) => {
    const details = [...form.details];
    details[idx] = { ...details[idx], [field]: value };

    if (field === "treatmentId" || field === "days") {
      const t = treatmentById(details[idx].treatmentId);
      const days = Number(details[idx].days) || 1;
      if (t && t.defaultRate != null) {
        details[idx].amount = (t.defaultRate * days).toFixed(2);
      }
    }
    setForm({ ...form, details });
  };

  const addLine = () => setForm({ ...form, details: [...form.details, emptyLine()] });
  const removeLine = (idx) => setForm({ ...form, details: form.details.filter((_, i) => i !== idx) });

  const treatmentTotal = useMemo(
    () => form.details.reduce((sum, d) => sum + (Number(d.amount) || 0), 0),
    [form.details]
  );
  const roomTotal = useMemo(() => {
    const room = roomById(form.roomId);
    const days = Number(form.roomDays) || 0;
    return room ? room.ratePerDay * days : 0;
  }, [form.roomId, form.roomDays, rooms]);
  const grandTotal = treatmentTotal + roomTotal;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const details = form.details
      .filter((d) => d.treatmentId)
      .map((d) => ({
        treatmentId: Number(d.treatmentId),
        days: Number(d.days) || 1,
        amount: d.amount === "" ? null : Number(d.amount),
      }));

    const payload = {
      patientId: Number(form.patientId),
      bookingDate: form.bookingDate,
      roomId: form.roomId ? Number(form.roomId) : null,
      roomDays: form.roomDays === "" ? null : Number(form.roomDays),
      meal: form.meal,
      details,
    };

    try {
      if (editingId) await updateBooking(editingId, payload);
      else await createBooking(payload);
      setShowForm(false);
      load();
    } catch (err) {
      setErrors({ general: err.response?.data?.message || "Save failed. Please check required fields." });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this booking?")) return;
    await deleteBooking(id);
    load();
  };

  const handleStatus = async (id, status) => {
    await updateBookingStatus(id, status);
    load();
  };

  return (
    <div>
      <h1 className="page-title">Panchakarma Bookings (पंचकर्म तपशील)</h1>
      <div className="toolbar">
        <div className="muted">Treatment day-plan, room details, and billing per patient visit.</div>
        <button className="btn" onClick={openCreate}>+ New Booking</button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr><th>ID</th><th>Booking No</th><th>Patient</th><th>Date</th><th>Room</th><th>Total (₹)</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>{b.id}</td>
                <td>{b.bookingNo || "-"}</td>
                <td>{b.patient?.name}</td>
                <td>{b.bookingDate}</td>
                <td>{b.room?.roomType || "-"}</td>
                <td>{b.totalAmount != null ? b.totalAmount.toFixed(2) : "-"}</td>
                <td><span className={`badge ${b.status}`}>{b.status}</span></td>
                <td className="actions-cell">
                  <button className="btn small secondary" onClick={() => setViewing(b)}>View</button>
                  <button className="btn small secondary" onClick={() => openEdit(b)}>Edit</button>
                  {b.status === "ACTIVE" && (
                    <button className="btn small" onClick={() => handleStatus(b.id, "COMPLETED")}>Complete</button>
                  )}
                  <button className="btn small danger" onClick={() => handleDelete(b.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {bookings.length === 0 && <tr><td colSpan="8" className="muted">No bookings found.</td></tr>}
          </tbody>
        </table>
      </div>

      {showForm && (
        <Modal title={editingId ? "Edit Booking" : "New Panchakarma Booking"} onClose={() => setShowForm(false)} width={800}>
          <form onSubmit={handleSubmit}>
            {errors.general && <div className="error-text">{errors.general}</div>}
            <div className="form-grid">
              <div>
                <label>Date *</label>
                <input type="date" name="bookingDate" value={form.bookingDate} onChange={handleChange} required />
              </div>
              <div className="full">
                <label>Patient (नाव) *</label>
                <select name="patientId" value={form.patientId} onChange={handleChange} required>
                  <option value="">-- select patient --</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            </div>

            <h4 style={{ color: "#7a1f1f", marginTop: 18, marginBottom: 8 }}>पंचकर्म तपशील (Treatment Lines)</h4>
            {form.details.map((line, idx) => (
              <div className="detail-row" key={idx}>
                <div>
                  <label>Treatment</label>
                  <select value={line.treatmentId} onChange={(e) => handleLineChange(idx, "treatmentId", e.target.value)}>
                    <option value="">-- select --</option>
                    {treatments.map((t) => <option key={t.id} value={t.id}>{t.nameMarathi || t.name}</option>)}
                  </select>
                </div>
                <div>
                  <label>Days (दिवस)</label>
                  <input type="number" min="1" value={line.days} onChange={(e) => handleLineChange(idx, "days", e.target.value)} />
                </div>
                <div>
                  <label>Amount ₹ (रक्कम)</label>
                  <input type="number" step="0.01" value={line.amount} onChange={(e) => handleLineChange(idx, "amount", e.target.value)} />
                </div>
                <div>
                  <button type="button" className="btn small danger" onClick={() => removeLine(idx)}>✕</button>
                </div>
              </div>
            ))}
            <button type="button" className="btn secondary small" onClick={addLine}>+ Add Treatment Line</button>

            <h4 style={{ color: "#7a1f1f", marginTop: 18, marginBottom: 8 }}>रुम तपशील (Room Details)</h4>
            <div className="form-grid">
              <div>
                <label>Room Type</label>
                <select name="roomId" value={form.roomId} onChange={handleChange}>
                  <option value="">-- none --</option>
                  {rooms.map((r) => <option key={r.id} value={r.id}>{r.roomType} (₹{r.ratePerDay}/day)</option>)}
                </select>
              </div>
              <div>
                <label>Room Days</label>
                <input type="number" min="0" name="roomDays" value={form.roomDays} onChange={handleChange} />
              </div>
              <div className="full">
                <label>Meal (भोजन)</label>
                <input name="meal" value={form.meal} onChange={handleChange} />
              </div>
            </div>

            <div className="total-line">एकुण (Total): ₹{grandTotal.toFixed(2)}</div>

            <div style={{ marginTop: 16, textAlign: "right" }}>
              <button type="submit" className="btn">{editingId ? "Update" : "Save"}</button>
            </div>
          </form>
        </Modal>
      )}

      {viewing && (
        <Modal title={`Booking #${viewing.id} — ${viewing.patient?.name}`} onClose={() => setViewing(null)} width={700}>
          <p className="muted">
            Booking No: {viewing.bookingNo || "-"} &nbsp;|&nbsp; Date: {viewing.bookingDate} &nbsp;|&nbsp;
            Status: <span className={`badge ${viewing.status}`}>{viewing.status}</span>
          </p>
          <table>
            <thead><tr><th>Treatment</th><th>Days</th><th>Amount ₹</th></tr></thead>
            <tbody>
              {(viewing.details || []).map((d) => (
                <tr key={d.id}>
                  <td>{d.treatment?.nameMarathi || d.treatment?.name}</td>
                  <td>{d.days}</td>
                  <td>{d.amount?.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {viewing.room && (
            <p style={{ marginTop: 10 }}>
              Room: {viewing.room.roomType} × {viewing.roomDays} days (₹{viewing.room.ratePerDay}/day)
            </p>
          )}
          {viewing.meal && <p>Meal: {viewing.meal}</p>}
          <div className="total-line">एकुण (Total): ₹{viewing.totalAmount?.toFixed(2)}</div>
        </Modal>
      )}
    </div>
  );
}
