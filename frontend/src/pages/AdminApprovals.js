import React, { useCallback, useEffect, useState } from "react";
import api from "../api/axiosConfig";

export default function AdminApprovals() {
  const [accounts, setAccounts] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [approvingId, setApprovingId] = useState(null);

  const loadAccounts = useCallback(() => {
    setLoading(true);
    api.get("/admin/accounts/pending")
      .then((response) => setAccounts(response.data))
      .catch((requestError) => setError(requestError.response?.data?.message || "Could not load pending accounts."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const approveAccount = async (account) => {
    setApprovingId(account.id);
    setError("");
    setNotice("");
    try {
      await api.patch(`/admin/accounts/${account.id}/approve`);
      setAccounts((current) => current.filter((item) => item.id !== account.id));
      setNotice(`${account.fullName}'s account is approved.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not approve this account.");
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <div>
      <h1 className="page-title">Account approvals</h1>
      <p className="muted">Review staff sign-up requests before granting access to patient records.</p>
      {error && <div className="auth-message auth-error" role="alert">{error}</div>}
      {notice && <div className="auth-message auth-success" role="status">{notice}</div>}
      <div className="card admin-accounts">
        {loading ? <p className="muted">Loading access requests…</p> : accounts.length === 0 ? (
          <p className="muted">No pending account requests.</p>
        ) : (
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Requested</th><th>Action</th></tr></thead>
            <tbody>
              {accounts.map((account) => (
                <tr key={account.id}>
                  <td>{account.fullName}</td>
                  <td>{account.email}</td>
                  <td>{account.createdAt ? new Date(account.createdAt).toLocaleDateString() : "-"}</td>
                  <td>
                    <button className="btn small" disabled={approvingId === account.id} onClick={() => approveAccount(account)}>
                      {approvingId === account.id ? "Approving…" : "Approve"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
