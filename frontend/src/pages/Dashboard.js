import React, { useEffect, useState } from "react";
import { getPatients } from "../api/patientApi";
import { getBookings } from "../api/bookingApi";
import { getCasePapers } from "../api/casePaperApi";

export default function Dashboard() {
  const [counts, setCounts] = useState({ patients: 0, bookings: 0, casePapers: 0 });
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getPatients(), getBookings(), getCasePapers()])
      .then(([p, b, c]) =>
        setCounts({ patients: p.data.length, bookings: b.data.length, casePapers: c.data.length })
      )
      .catch(() =>
        setError("Could not reach the backend API at http://localhost:8080 — is Spring Boot running?")
      );
  }, []);

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div className="hero-copy">
          <div className="eyebrow">SADGURU MOREDADA TRUST · PANCHAKARMA</div>
          <h1>Care that begins<br /><em>with attention.</em></h1>
          <p>One quiet place to hold every patient story, treatment plan, and healing detail.</p>
          <div className="hero-actions">
            <a className="btn hero-button" href="/case-papers">Open case papers <span>→</span></a>
            <span className="hero-note">आयुर्वेदिक उपचार केंद्र</span>
          </div>
        </div>
        <div className="hero-portrait">
          <div className="portrait-halo" />
          <img src="/sadguru.png" alt="Sadguru Moredada" onError={(event) => { event.currentTarget.style.display = "none"; }} />
          <div className="portrait-caption"><span>श्री सद्गुरु मोरेदादा</span><small>Compassion · Discipline · Healing</small></div>
        </div>
      </section>

      <div className="section-heading">
        <div><span className="eyebrow">TODAY AT A GLANCE</span><h2>Clinic pulse</h2></div>
        <span className="live-mark"><i /> Live records</span>
      </div>
      {error && <div className="card" style={{ color: "#b23a3a" }}>{error}</div>}
      <div className="stat-grid">
        <div className="stat-card stat-card-patient"><span className="stat-icon">✦</span><div className="muted">Total patients</div><strong>{counts.patients}</strong><small>Registered in clinic</small></div>
        <div className="stat-card stat-card-case"><span className="stat-icon">⌁</span><div className="muted">Case papers</div><strong>{counts.casePapers}</strong><small>Examination records</small></div>
        <div className="stat-card stat-card-booking"><span className="stat-icon">◒</span><div className="muted">Panchakarma bookings</div><strong>{counts.bookings}</strong><small>Active treatment plans</small></div>
      </div>
      <div className="dashboard-footer">
        <div><span className="eyebrow">THE PRACTICE</span><h2>Rooted in seva.</h2><p>Register patients, record examinations, and shape each Panchakarma journey with clarity.</p></div>
        <div className="footer-mark">॥<br /><small>शुभम्</small></div>
      </div>
    </div>
  );
}
