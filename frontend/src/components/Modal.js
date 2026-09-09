import React from "react";

export default function Modal({ title, onClose, children, width = 600 }) {
  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
        display: "flex", alignItems: "flex-start", justifyContent: "center",
        paddingTop: "40px", zIndex: 1000, overflowY: "auto",
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{ width, maxWidth: "95%", marginBottom: 40 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="toolbar">
          <h3 style={{ color: "#7a1f1f", margin: 0 }}>{title}</h3>
          <button className="btn secondary small" onClick={onClose}>Close ✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
