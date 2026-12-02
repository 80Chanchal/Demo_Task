import React from "react";
import { NavLink } from "react-router-dom";

export default function Sidebar({ user, onLogout }) {
  const linkClass = ({ isActive }) => (isActive ? "active" : "");
  return (
    <div className="sidebar">
      <div className="brand-lockup">
        <img className="brand-logo" src="/hospital-logo.png" alt="Sadguru Moredada hospital" />
        <div className="brand-copy">
          <strong>Sadguru Moredada</strong>
          <span>Charitable Hospital</span>
        </div>
      </div>
      <div className="sidebar-rule" />
      <p className="sidebar-label">CLINIC CONSOLE</p>
      <nav className="sidebar-nav" aria-label="Primary navigation">
        <NavLink to="/" end className={linkClass}>Dashboard</NavLink>
        <NavLink to="/patients" className={linkClass}>Patients</NavLink>
        <NavLink to="/doctors" className={linkClass}>Doctors</NavLink>
        <NavLink to="/case-papers" className={linkClass}>Case Papers</NavLink>
        <NavLink to="/bookings" className={linkClass}>Panchakarma Bookings</NavLink>
        <NavLink to="/treatments" className={linkClass}>Treatment Master</NavLink>
        <NavLink to="/rooms" className={linkClass}>Room Master</NavLink>
        {user?.role === "ADMIN" && <NavLink to="/admin/accounts" className={linkClass}>Account approvals</NavLink>}
      </nav>
      <div className="sidebar-account">
        <div className="sidebar-account-name">{user?.fullName}</div>
        <div className="sidebar-account-role">{user?.role === "ADMIN" ? "Administrator" : "Staff account"}</div>
        <button type="button" className="sidebar-logout" onClick={onLogout}>Sign out</button>
      </div>
    </div>
  );
}
