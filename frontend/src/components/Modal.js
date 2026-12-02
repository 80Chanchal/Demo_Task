import React from "react";

export default function Modal({ title, onClose, children, width = 600 }) {
  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
    >
      <div
        className="card modal-panel"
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
