import React, { useEffect, useState } from "react";
import { getCasePapers, createCasePaper, updateCasePaper, deleteCasePaper } from "../api/casePaperApi";
import { getPatients } from "../api/patientApi";
import { getDoctors } from "../api/doctorApi";
import Modal from "../components/Modal";

// The 14 fixed परिक्षण rows printed on the case-paper form
const PARAMETERS = [
  { key: "NADI", label: "1. नाडी (Pulse)" },
  { key: "JIVHA", label: "2. जिव्हा (Tongue)" },
  { key: "NETRA", label: "3. नेत्र (Eyes)" },
  { key: "NAKH", label: "4. नख (Nails)" },
  { key: "MAL", label: "5. मल (Stool)" },
  { key: "MUTRA", label: "6. मुत्र (Urine)" },
  { key: "RAKTADAB", label: "7. रक्तदाब (Blood Pressure)" },
  { key: "TAPA", label: "8. त्वचा (Skin/Temp)" },
  { key: "KSHUDHA", label: "9. क्षुधा (Appetite)" },
  { key: "TAPMAN", label: "10. तापमान (Temperature)" },
  { key: "SATVA", label: "11. सत्व (Mental strength)" },
  { key: "PRAKRUTI", label: "12. प्रकृती (Constitution)" },
  { key: "AGNI", label: "13. अग्नि (Digestive fire)" },
  { key: "KOSHTHA", label: "14. कोष्ठ (Bowel type)" },
];

const emptyExamMap = () =>
  PARAMETERS.reduce((acc, p) => {
    acc[p.key] = { lakshane: [""], chikitsa: [""] };
    return acc;
  }, {});

const toEntryArray = (value) => {
  if (Array.isArray(value)) return value.length ? [...value] : [""];
  if (typeof value !== "string" || !value.trim()) return [""];
  return value.split("\n");
};

const normalizeExamMap = (source = {}) => {
  const base = emptyExamMap();
  PARAMETERS.forEach((p) => {
    const existing = source[p.key] || {};
    base[p.key] = {
      lakshane: toEntryArray(existing.lakshane),
      chikitsa: toEntryArray(existing.chikitsa),
    };
  });
  return base;
};

const emptyForm = {
  patientId: "", doctorId: "", visitDate: new Date().toISOString().slice(0, 10),
  rxNotes: "", examMap: normalizeExamMap(),
};

const makeFormState = (partial = {}) => ({
  ...emptyForm,
  ...partial,
  examMap: normalizeExamMap(partial.examMap),
});

export default function CasePapers() {
  const [casePapers, setCasePapers] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [viewing, setViewing] = useState(null);

  const load = () => getCasePapers().then((res) => setCasePapers(res.data));

  useEffect(() => {
    load();
    getPatients().then((res) => setPatients(res.data));
    getDoctors().then((res) => setDoctors(res.data));
  }, []);

  const openCreate = () => { setForm(makeFormState()); setEditingId(null); setErrors({}); setShowForm(true); };

  const openEdit = (cp) => {
    const examMap = normalizeExamMap();
    (cp.examinations || []).forEach((e) => {
      examMap[e.parameter] = {
        lakshane: toEntryArray(e.lakshane),
        chikitsa: toEntryArray(e.chikitsa),
      };
    });
    setForm(makeFormState({
      patientId: cp.patient?.id || "",
      doctorId: cp.doctor?.id || "",
      visitDate: cp.visitDate || new Date().toISOString().slice(0, 10),
      rxNotes: cp.rxNotes || "",
      examMap,
    }));
    setEditingId(cp.id);
    setErrors({});
    setShowForm(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleExamChange = (paramKey, field, index, value) => {
    const safeExamMap = normalizeExamMap(form.examMap || {});
    const entries = [...toEntryArray(safeExamMap[paramKey]?.[field])];
    entries[index] = value;
    setForm({
      ...form,
      examMap: { ...safeExamMap, [paramKey]: { ...(safeExamMap[paramKey] || {}), [field]: entries } },
    });
  };

  const addExamEntry = (paramKey, field) => {
    const safeExamMap = normalizeExamMap(form.examMap || {});
    setForm({
      ...form,
      examMap: {
        ...safeExamMap,
        [paramKey]: {
          ...safeExamMap[paramKey],
          [field]: [...toEntryArray(safeExamMap[paramKey]?.[field]), ""],
        },
      },
    });
  };

  const removeExamEntry = (paramKey, field, index) => {
    const safeExamMap = normalizeExamMap(form.examMap || {});
    const entries = toEntryArray(safeExamMap[paramKey]?.[field]).filter((_, entryIndex) => entryIndex !== index);
    setForm({
      ...form,
      examMap: {
        ...safeExamMap,
        [paramKey]: {
          ...safeExamMap[paramKey],
          [field]: entries.length ? entries : [""],
        },
      },
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const safeExamMap = normalizeExamMap(form.examMap || {});
    const examinations = PARAMETERS
      .map((p) => ({
        parameter: p.key,
        lakshane: toEntryArray(safeExamMap[p.key]?.lakshane).filter((value) => value.trim()).join("\n"),
        chikitsa: toEntryArray(safeExamMap[p.key]?.chikitsa).filter((value) => value.trim()).join("\n"),
      }))
      .filter((e) => (e.lakshane && e.lakshane.trim()) || (e.chikitsa && e.chikitsa.trim()));

    const payload = {
      patientId: Number(form.patientId),
      doctorId: form.doctorId ? Number(form.doctorId) : null,
      visitDate: form.visitDate,
      rxNotes: form.rxNotes || "",
      examinations,
    };

    try {
      if (editingId) await updateCasePaper(editingId, payload);
      else await createCasePaper(payload);
      setShowForm(false);
      load();
    } catch (err) {
      setErrors({ general: err.response?.data?.message || "Save failed. Please check required fields." });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this case paper?")) return;
    await deleteCasePaper(id);
    load();
  };

  return (
    <div>
      <h1 className="page-title">Case Papers (रूग्ण तपासणी)</h1>
      <div className="toolbar">
        <div className="muted">Examination record: नाडी, जिव्हा, नेत्र, नख, मल, मुत्र, रक्तदाब आदी.</div>
        <button className="btn" onClick={openCreate}>+ New Case Paper</button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr><th>ID</th><th>Case No</th><th>Patient</th><th>Doctor</th><th>Visit Date</th><th></th></tr>
          </thead>
          <tbody>
            {casePapers.map((cp) => (
              <tr key={cp.id}>
                <td>{cp.id}</td>
                <td>{cp.caseNo || "-"}</td>
                <td>{cp.patient?.name}</td>
                <td>{cp.doctor?.name || "-"}</td>
                <td>{cp.visitDate}</td>
                <td className="actions-cell">
                  <button className="btn small secondary" onClick={() => setViewing(cp)}>View</button>
                  <button className="btn small secondary" onClick={() => openEdit(cp)}>Edit</button>
                  <button className="btn small danger" onClick={() => handleDelete(cp.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {casePapers.length === 0 && <tr><td colSpan="6" className="muted">No case papers found.</td></tr>}
          </tbody>
        </table>
      </div>

      {showForm && (
        <Modal title={editingId ? "Edit Case Paper" : "New Case Paper"} onClose={() => setShowForm(false)} width={800}>
          <form onSubmit={handleSubmit}>
            {errors.general && <div className="error-text">{errors.general}</div>}
            <div className="form-grid">
              <div>
                <label>Visit Date *</label>
                <input type="date" name="visitDate" value={form.visitDate} onChange={handleChange} required />
              </div>
              <div>
                <label>Patient (पेशन्टचे नांव) *</label>
                <select name="patientId" value={form.patientId} onChange={handleChange} required>
                  <option value="">-- select patient --</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label>Doctor (डॉक्टर)</label>
                <select name="doctorId" value={form.doctorId} onChange={handleChange}>
                  <option value="">-- select doctor --</option>
                  {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="full">
                <label>Rx Notes</label>
                <textarea name="rxNotes" rows="2" value={form.rxNotes} onChange={handleChange} />
              </div>
            </div>

            <h4 style={{ color: "#7a1f1f", marginTop: 20 }}>परिक्षण (Examination)</h4>
            <table>
              <thead><tr><th style={{ width: "26%" }}>परिक्षण</th><th>रूग्ण लक्षणे (Symptoms)</th><th>चिकित्सा (Treatment)</th></tr></thead>
              <tbody>
                {PARAMETERS.map((p) => (
                  <tr key={p.key}>
                    <td>{p.label}</td>
                    <td>
                      <div className="exam-entry-list">
                        {toEntryArray(form.examMap?.[p.key]?.lakshane).map((value, index) => (
                          <div className="exam-entry" key={index}>
                            <input
                              value={value}
                              onChange={(e) => handleExamChange(p.key, "lakshane", index, e.target.value)}
                            />
                            {index > 0 && (
                              <button type="button" className="exam-remove" onClick={() => removeExamEntry(p.key, "lakshane", index)} aria-label="Remove symptom">×</button>
                            )}
                          </div>
                        ))}
                        <button type="button" className="exam-add" onClick={() => addExamEntry(p.key, "lakshane")} aria-label="Add more symptom" title="Add more symptom">
                          <span aria-hidden="true">+</span>
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="exam-entry-list">
                        {toEntryArray(form.examMap?.[p.key]?.chikitsa).map((value, index) => (
                          <div className="exam-entry" key={index}>
                            <input
                              value={value}
                              onChange={(e) => handleExamChange(p.key, "chikitsa", index, e.target.value)}
                            />
                            {index > 0 && (
                              <button type="button" className="exam-remove" onClick={() => removeExamEntry(p.key, "chikitsa", index)} aria-label="Remove treatment">×</button>
                            )}
                          </div>
                        ))}
                        <button type="button" className="exam-add" onClick={() => addExamEntry(p.key, "chikitsa")} aria-label="Add more treatment" title="Add more treatment">
                          <span aria-hidden="true">+</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ marginTop: 16, textAlign: "right" }}>
              <button type="submit" className="btn">{editingId ? "Update" : "Save"}</button>
            </div>
          </form>
        </Modal>
      )}

      {viewing && (
        <Modal title={`Case Paper #${viewing.id} — ${viewing.patient?.name}`} onClose={() => setViewing(null)} width={750}>
          <p className="muted">
            Case No: {viewing.caseNo || "-"} &nbsp;|&nbsp; Visit Date: {viewing.visitDate} &nbsp;|&nbsp;
            Doctor: {viewing.doctor?.name || "-"}
          </p>
          {viewing.rxNotes && <p><strong>Rx:</strong> {viewing.rxNotes}</p>}
          <table>
            <thead><tr><th>परिक्षण</th><th>लक्षणे</th><th>चिकित्सा</th></tr></thead>
            <tbody>
              {PARAMETERS.map((p) => {
                const found = (viewing.examinations || []).find((e) => e.parameter === p.key);
                if (!found || (!found.lakshane && !found.chikitsa)) return null;
                return (
                  <tr key={p.key}>
                    <td>{p.label}</td>
                    <td>{found.lakshane ? found.lakshane.split("\n").map((value, index) => <div key={index}>{value}</div>) : "-"}</td>
                    <td>{found.chikitsa ? found.chikitsa.split("\n").map((value, index) => <div key={index}>{value}</div>) : "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Modal>
      )}
    </div>
  );
}
