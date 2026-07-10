import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { API_BASE } from "../config";

const LISTINGS_API = `${API_BASE}/api/listings`;
const MESSAGES_API = `${API_BASE}/api/messages`;

const EMPTY_FORM = {
  title: "",
  category: "Cabin",
  description: "",
  price: "",
  unit: "per night",
  image: "",
  available: true,
};

// ─── Tiny helper: format date string ─────────────────────────────────────────
const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

// ═══════════════════════════════════════════════════════════════════════════════
//  LISTINGS TAB
// ═══════════════════════════════════════════════════════════════════════════════
function ListingsTab({ token, isAdmin }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  // ── Fetch ─────────────────────────────────────────────────────────────────
  const fetchListings = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(LISTINGS_API);
      if (!res.ok) throw new Error("Failed to fetch listings");
      setListings(await res.json());
    } catch (err) {
      setError(err.message || "Could not load listings. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchListings(); }, []);

  // ── Form handlers ──────────────────────────────────────────────────────────
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const openAddForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
    setStatusMsg("");
  };

  const openEditForm = (item) => {
    setForm({
      title: item.title,
      category: item.category,
      description: item.description,
      price: item.price,
      unit: item.unit || "per night",
      image: item.image || "",
      available: item.available ?? true,
    });
    setEditingId(item._id);
    setShowForm(true);
    setStatusMsg("");
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  // ── Save (Create or Update) ────────────────────────────────────────────────
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg("");

    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `${LISTINGS_API}/${editingId}` : LISTINGS_API;

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Save failed");

      setStatusMsg(editingId ? "Listing updated successfully." : "Listing created successfully.");
      cancelForm();
      fetchListings();
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;

    try {
      const res = await fetch(`${LISTINGS_API}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setStatusMsg("Listing deleted.");
      fetchListings();
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    }
  };

  return (
    <>
      {/* ── Header bar ────────────────────────────────────────────────── */}
      <div className="cms-header-bar">
        <div>
          <h2 className="cms-title">Listings Manager</h2>
          <p className="cms-subtitle">
            {listings.length} {listings.length === 1 ? "listing" : "listings"} in database
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          {isAdmin && !showForm && (
            <button id="cms-add-btn" className="btn" onClick={openAddForm}>
              + Add Listing
            </button>
          )}
          {!isAdmin && (
            <span className="cms-readonly-notice">🔒 View Only — Admin required</span>
          )}
          <button className="btn btn-ghost" onClick={fetchListings} title="Refresh">
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* ── Status message ────────────────────────────────────────────── */}
      {statusMsg && (
        <div
          className={`cms-status ${statusMsg.startsWith("Error") ? "error" : "success"}`}
          style={{ marginBottom: "1rem" }}
        >
          {statusMsg}
        </div>
      )}

      {/* ── Add / Edit Form ───────────────────────────────────────────── */}
      {showForm && isAdmin && (
        <div className="cms-form-wrap">
          <form id="cms-listing-form" className="cms-form" onSubmit={handleSave}>
            <h3>{editingId ? "✏ Edit Listing" : "✚ New Listing"}</h3>

            <div className="cms-form-grid">
              <div className="cms-field">
                <label htmlFor="cms-title">Title *</label>
                <input
                  id="cms-title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Pinecrest Cabin"
                  required
                />
              </div>

              <div className="cms-field">
                <label htmlFor="cms-category">Category *</label>
                <select id="cms-category" name="category" value={form.category} onChange={handleChange}>
                  <option>Cabin</option>
                  <option>Treehouse</option>
                  <option>Cottage</option>
                  <option>Lodge</option>
                </select>
              </div>

              <div className="cms-field">
                <label htmlFor="cms-price">Price *</label>
                <input
                  id="cms-price"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="e.g. ₹4,200"
                  required
                />
              </div>

              <div className="cms-field">
                <label htmlFor="cms-unit">Unit</label>
                <input
                  id="cms-unit"
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                  placeholder="per night"
                />
              </div>

              <div className="cms-field cms-field--full">
                <label htmlFor="cms-description">Description *</label>
                <textarea
                  id="cms-description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the stay…"
                  rows={3}
                  required
                />
              </div>

              <div className="cms-field cms-field--full">
                <label htmlFor="cms-image">Image URL</label>
                <input
                  id="cms-image"
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://…"
                />
              </div>

              {/* ── Available toggle ── */}
              <div className="cms-field">
                <label>Availability</label>
                <div className="cms-toggle-row">
                  <label className="cms-toggle">
                    <input
                      type="checkbox"
                      name="available"
                      checked={form.available}
                      onChange={handleChange}
                    />
                    <span className="cms-toggle-slider" />
                  </label>
                  <span className="cms-toggle-label">
                    {form.available ? "Available" : "Unavailable"}
                  </span>
                </div>
              </div>
            </div>

            <div className="cms-form-actions">
              <button id="cms-save-btn" type="submit" className="btn" disabled={saving}>
                {saving ? "Saving…" : editingId ? "Update Listing" : "Create Listing"}
              </button>
              <button id="cms-cancel-btn" type="button" className="btn btn-ghost" onClick={cancelForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Table ─────────────────────────────────────────────────────── */}
      <div className="table-top-container" style={{ padding: 0, marginBottom: "1rem" }}>
        <div className="table-container">
          {loading ? (
            <div className="cms-loading">Loading listings…</div>
          ) : error ? (
            <div className="cms-error-box">{error}</div>
          ) : listings.length === 0 ? (
            <div className="cms-empty">
              No listings yet.{isAdmin ? " Click \"+ Add Listing\" to create one." : ""}
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Available</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {listings.map((item) => (
                  <tr key={item._id}>
                    <td>{item.title}</td>
                    <td>
                      <span className="cms-category-tag">{item.category}</span>
                    </td>
                    <td>
                      {item.price}{" "}
                      <small className="cms-unit">{item.unit}</small>
                    </td>
                    <td>
                      <span className={`cms-badge ${item.available ? "available" : "unavailable"}`}>
                        {item.available ? "✓ Yes" : "✗ No"}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="cms-actions-cell">
                        <button
                          className="btn btn-primary"
                          onClick={() => openEditForm(item)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(item._id, item.title)}
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  MESSAGES TAB  (admin only)
// ═══════════════════════════════════════════════════════════════════════════════
function MessagesTab({ token, isAdmin }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const fetchMessages = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(MESSAGES_API, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 403) throw new Error("Admin access required to view messages.");
      if (!res.ok) throw new Error("Failed to fetch messages");
      setMessages(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) fetchMessages();
    else {
      setLoading(false);
      setError("Admin access required.");
    }
  }, [isAdmin]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this message?")) return;
    try {
      const res = await fetch(`${MESSAGES_API}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setStatusMsg("Message deleted.");
      fetchMessages();
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    }
  };

  return (
    <>
      <div className="cms-header-bar">
        <div>
          <h2 className="cms-title">Contact Inbox</h2>
          <p className="cms-subtitle">
            {messages.length} {messages.length === 1 ? "message" : "messages"} received
          </p>
        </div>
        <button className="btn btn-ghost" onClick={fetchMessages} title="Refresh">
          ↻ Refresh
        </button>
      </div>

      {statusMsg && (
        <div
          className={`cms-status ${statusMsg.startsWith("Error") ? "error" : "success"}`}
          style={{ marginBottom: "1rem" }}
        >
          {statusMsg}
        </div>
      )}

      {loading ? (
        <div className="cms-loading">Loading messages…</div>
      ) : error ? (
        <div className="cms-error-box">{error}</div>
      ) : messages.length === 0 ? (
        <div className="cms-empty">No messages yet. They'll appear here when visitors submit the contact form.</div>
      ) : (
        messages.map((msg) => (
          <div key={msg._id} className="cms-msg-card">
            <div className="cms-msg-meta">
              <span className="cms-msg-name">{msg.name}</span>
              <span className="cms-msg-email">{msg.email}</span>
              <span className="cms-msg-date">{fmtDate(msg.createdAt)}</span>
            </div>
            <div className="cms-msg-subject">{msg.subject}</div>
            <div className="cms-msg-body">{msg.message}</div>
            {isAdmin && (
              <div className="cms-msg-del-btn">
                <button className="btn btn-danger" onClick={() => handleDelete(msg._id)}>
                  Delete
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN CMS COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
const CMS = () => {
  const { token, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState("listings");

  return (
    <div className="cms-page-wrap">
      {/* ── Tab bar ─────────────────────────────────────────────────────── */}
      <div className="cms-tabs">
        <button
          className={`cms-tab-btn ${activeTab === "listings" ? "active" : ""}`}
          onClick={() => setActiveTab("listings")}
        >
          Listings
        </button>
        <button
          className={`cms-tab-btn ${activeTab === "messages" ? "active" : ""}`}
          onClick={() => setActiveTab("messages")}
        >
          Messages {!isAdmin && "🔒"}
        </button>
      </div>

      {/* ── Active tab content ───────────────────────────────────────────── */}
      {activeTab === "listings" && (
        <ListingsTab token={token} isAdmin={isAdmin} />
      )}
      {activeTab === "messages" && (
        <MessagesTab token={token} isAdmin={isAdmin} />
      )}
    </div>
  );
};

export default CMS;