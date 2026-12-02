import React, { useEffect, useState } from "react";
import { getPatients } from "../api/patientApi";
import { getBookings } from "../api/bookingApi";
import { getCasePapers } from "../api/casePaperApi";

const facilityPhotos = [
  { src: "/hospital-exterior-1.jpg", title: "Hospital exterior", alt: "Front exterior view of the hospital" },
  { src: "/hospital-main-entry.jpg", title: "Main hospital entry", alt: "Covered main entry of the hospital" },
  { src: "/hospital-main-door.jpg", title: "Hospital entrance", alt: "Main doorway and Ayurvedic center sign" },
  { src: "/hospital-waiting-area.jpg", title: "Waiting area", alt: "Patient seating in the waiting area" },
  { src: "/hospital-doctor-corridor.jpg", title: "Doctor's corridor", alt: "Corridor leading to the doctor's cabin" },
  { src: "/hospital-general-hall.jpg", title: "General hall", alt: "Beds in the general hospital hall" },
  { src: "/hospital-special-room-2.jpg", title: "Special room", alt: "Bed and seating in a special room" },
  { src: "/hospital-passage-2.jpg", title: "Treatment-room passage", alt: "Passage connecting treatment rooms" },
  { src: "/hospital-semi-special-room-1.jpg", title: "Semi-special room", alt: "Patient beds in a semi-special room" },
  { src: "/hospital-passage-3.jpg", title: "Hospital corridor", alt: "Hospital corridor with patient rooms" },
  { src: "/hospital-room.jpg", title: "Patient room", alt: "Beds arranged in a hospital patient room" },
];

const treatmentPhotos = [
  { src: "/kati-basti-treatment.jpg", title: "Kati Basti", alt: "Therapist performing a Kati Basti treatment" },
  { src: "/kati-basti-therapy.jpg", title: "Panchakarma therapy", alt: "Ayurvedic therapist providing a traditional treatment" },
  { src: "/basti-treatment.jpg", title: "Basti treatment room", alt: "Ayurvedic treatment beds in a therapy room" },
  { src: "/hospital-treatment-room.jpg", title: "Treatment room", alt: "Equipment and treatment beds in the therapy room" },
  { src: "/ayurved-hospital-poster-copy.jpg", title: "Ayurvedic treatment center", alt: "Hospital poster describing Ayurvedic treatments", poster: true },
  { src: "/ayurvedic-services-poster-1.jpg", title: "Care and services", alt: "Hospital poster describing patient care and services", poster: true },
];

function PhotoGallery({ eyebrow, title, photos }) {
  return (
    <section className="photo-gallery-section">
      <div className="section-heading gallery-section-heading">
        <div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>
      </div>
      <div className="photo-gallery">
        {photos.map((photo) => (
          <article className={`photo-card${photo.poster ? " poster-card" : ""}`} key={photo.src}>
            <img src={photo.src} alt={photo.alt} loading="lazy" />
            <h3>{photo.title}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}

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
      <figure className="dashboard-banner">
        <img src="/hospital-exterior-5.jpg" alt="Exterior of Sadguru Moredada Charitable Hospital" />
        <figcaption>
          <span>SADGURU MOREDADA TRUST</span>
          <strong>Sadguru Moredada Charitable Hospital</strong>
          <small>Ayurvedic Treatment &amp; Panchakarma Center</small>
        </figcaption>
      </figure>

      <div className="section-heading">
        <div><span className="eyebrow">TODAY AT A GLANCE</span><h2>Clinic overview</h2></div>
        <div className="dashboard-heading-actions">
          <a className="btn dashboard-case-button" href="/case-papers">Open case papers <span aria-hidden="true">→</span></a>
          <span className="live-mark"><i /> Live records</span>
        </div>
      </div>
      {error && <div className="card" style={{ color: "#b23a3a" }}>{error}</div>}
      <div className="stat-grid">
        <div className="stat-card stat-card-patient"><span className="stat-icon">✦</span><div className="muted">Total patients</div><strong>{counts.patients}</strong><small>Registered in clinic</small></div>
        <div className="stat-card stat-card-case"><span className="stat-icon">⌁</span><div className="muted">Case papers</div><strong>{counts.casePapers}</strong><small>Examination records</small></div>
        <div className="stat-card stat-card-booking"><span className="stat-icon">◒</span><div className="muted">Panchakarma bookings</div><strong>{counts.bookings}</strong><small>Active treatment plans</small></div>
      </div>

      <PhotoGallery eyebrow="OUR CAMPUS" title="Hospital & facilities" photos={facilityPhotos} />
      <PhotoGallery eyebrow="PANCHAKARMA" title="Treatments & services" photos={treatmentPhotos} />

      <div className="dashboard-footer">
        <div><span className="eyebrow">THE PRACTICE</span><h2>Rooted in seva.</h2><p>Register patients, record examinations, and shape each Panchakarma journey with clarity.</p></div>
        <div className="footer-mark">॥<br /><small>शुभम्</small></div>
      </div>
    </div>
  );
}
