import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Doctors from "./pages/Doctors";
import Treatments from "./pages/Treatments";
import Rooms from "./pages/Rooms";
import CasePapers from "./pages/CasePapers";
import Bookings from "./pages/Bookings";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Sidebar />
        <div className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/patients" element={<Patients />} />
            <Route path="/doctors" element={<Doctors />} />
            <Route path="/treatments" element={<Treatments />} />
            <Route path="/rooms" element={<Rooms />} />
            <Route path="/case-papers" element={<CasePapers />} />
            <Route path="/bookings" element={<Bookings />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}
