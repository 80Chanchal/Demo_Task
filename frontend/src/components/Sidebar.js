import React from "react";
import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const linkClass = ({ isActive }) => (isActive ? "active" : "");
  return (
    <div className="sidebar">
      <div className="brand-lockup"><div className="brand-symbol">ॐ</div><div><span>MOREDADA</span><strong>Ayurveda care</strong></div></div>
      <div className="sidebar-rule" />
      <p className="sidebar-label">CLINIC CONSOLE</p>
      <NavLink to="/" end className={linkClass}>Dashboard</NavLink>
      <NavLink to="/patients" className={linkClass}>Patients</NavLink>
      <NavLink to="/doctors" className={linkClass}>Doctors</NavLink>
      <NavLink to="/case-papers" className={linkClass}>Case Papers</NavLink>
      <NavLink to="/bookings" className={linkClass}>Panchakarma Bookings</NavLink>
      <NavLink to="/treatments" className={linkClass}>Treatment Master</NavLink>
      <NavLink to="/rooms" className={linkClass}>Room Master</NavLink>
    </div>
  );
}
