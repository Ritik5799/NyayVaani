import { useCallback, useEffect, useState } from 'react';
import {
  fetchAllGrievances,
  fetchStats,
  updateTicketStatus,
} from '../services/api';
import { statusBadgeClass } from '../components/TicketCard';
import { speakText, stopSpeaking } from '../services/speech';
import { VolumeIcon } from '../components/Icons';

const STATUS_OPTIONS = ['Submitted', 'Assigned', 'In Progress', 'Resolved', 'Rejected'];
const PRIORITY_OPTIONS = ['High', 'Medium', 'Low'];

function priorityBadgeClass(priority) {
  const p = (priority || '').toLowerCase();
  if (p === 'high') return 'badge badge-high';
  if (p === 'low') return 'badge badge-low';
  return 'badge badge-medium';
}

/**
 * Lightweight dashboard for NGOs and local authorities to review, route, and resolve grievances.
 */
export function AdminDashboard({ adminToken, onAdminTokenChange, onOfflineChange }) {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adminTokenInput, setAdminTokenInput] = useState(adminToken);
  const [requestError, setRequestError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [nextStatus, setNextStatus] = useState('In Progress');
  const [updateNote, setUpdateNote] = useState('');
  const [actorName, setActorName] = useState('Nodal Grievance Officer');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [listRes, statsRes] = await Promise.all([
        fetchAllGrievances({
          search,
          status: statusFilter,
          priority: priorityFilter,
          category: categoryFilter,
        }, adminToken),
        fetchStats(adminToken),
      ]);
      onOfflineChange?.(listRes.offline || statsRes.offline);
      setTickets(listRes.data || []);
      setStats(statsRes.data || null);
      setRequestError('');
    } catch (err) {
      setTickets([]);
      setStats(null);
      setRequestError(err.message || 'Could not load admin data.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter, categoryFilter, adminToken, onOfflineChange]);

  useEffect(() => {
    loadData();
    return () => stopSpeaking();
  }, [loadData]);

  const openModal = (ticket) => {
    setSelectedTicket(ticket);
    setNextStatus(ticket.status);
    setUpdateNote(ticket.resolution_note || '');
  };

  const handleSaveStatus = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;
    setSaving(true);
    try {
      const { data, offline } = await updateTicketStatus(
        selectedTicket.ticket_id,
        {
          status: nextStatus,
          note: updateNote,
          actor: actorName,
        },
        adminToken
      );
      onOfflineChange?.(offline);
      if (data) {
        setSelectedTicket(data);
        await loadData();
      }
    } catch (err) {
      setRequestError(err.message || 'Could not update ticket status.');
    } finally {
      setSaving(false);
    }
  };

  const handleTokenSubmit = (e) => {
    e.preventDefault();
    setRequestError('');
    onAdminTokenChange(adminTokenInput.trim());
  };

  const categoryEntries = stats?.by_category ? Object.entries(stats.by_category) : [];
  const maxCategoryCount = Math.max(1, ...categoryEntries.map(([, count]) => count));

  return (
    <div>
      <div className="card-header" style={{ marginBottom: 14 }}>
        <div>
          <h2 className="section-title">Authority &amp; NGO Dashboard</h2>
          <p className="section-subtitle">
            Monitor incoming voice grievances, AI routing accuracy, and update resolution statuses.
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={loadData}>
          Refresh
        </button>
      </div>

      <form className="card" onSubmit={handleTokenSubmit} style={{ marginBottom: 18 }}>
        <label className="field-label" htmlFor="admin-token">
          Admin token (required when configured)
        </label>
        <div className="search-inline">
          <input
            id="admin-token"
            type="password"
            className="text-input"
            autoComplete="off"
            value={adminTokenInput}
            onChange={(e) => setAdminTokenInput(e.target.value)}
            placeholder="Enter ADMIN_TOKEN"
          />
          <button type="submit" className="btn btn-accent" disabled={loading}>
            Apply &amp; refresh
          </button>
        </div>
        {requestError && (
          <div className="error-banner" role="alert">
            {requestError}
          </div>
        )}
      </form>

      {/* KPI Metrics (Success Metrics from requirements.md) */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Grievances</div>
          <div className="kpi-value">{stats?.total_grievances ?? tickets.length}</div>
          <div className="kpi-sub">Audio stored: 0 files</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Resolution Rate</div>
          <div className="kpi-value">{stats?.resolution_rate ?? 0}%</div>
          <div className="kpi-sub">
            {stats?.by_status?.Resolved ?? 0} resolved
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Avg Processing</div>
          <div className="kpi-value">
            {stats?.avg_processing_ms ? `${Math.round(stats.avg_processing_ms)} ms` : '—'}
          </div>
          <div className="kpi-sub">Target: under 5,000 ms</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Citizen Rating</div>
          <div className="kpi-value">
            {stats?.avg_satisfaction ? `${stats.avg_satisfaction}/5` : '—'}
          </div>
          <div className="kpi-sub">
            {stats?.feedback_count ?? 0} feedback responses
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      {categoryEntries.length > 0 && (
        <section className="card" style={{ marginBottom: 18, padding: 18 }}>
          <h3 style={{ margin: 0, fontSize: '0.96rem', color: '#0f2036' }}>
            Grievances by Category
          </h3>
          <div className="admin-bars">
            {categoryEntries.map(([cat, count]) => (
              <div key={cat} className="bar-row">
                <span style={{ fontWeight: 600, color: '#334155' }}>{cat}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${(count / maxCategoryCount) * 100}%` }}
                  />
                </div>
                <strong style={{ textAlign: 'right' }}>{count}</strong>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Filters */}
      <div className="filter-bar">
        <input
          type="text"
          className="text-input"
          placeholder="Search ticket ID, summary, location, department…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search grievances"
        />
        <select
          className="select-input"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          className="select-input"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="">All Priorities</option>
          {PRIORITY_OPTIONS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <select
          className="select-input"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All Categories</option>
          {categoryEntries.map(([cat]) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Category &amp; Dept</th>
              <th>Summary</th>
              <th>Language</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>
                  Loading grievances…
                </td>
              </tr>
            )}
            {!loading && tickets.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>
                  No grievances match the current filters.
                </td>
              </tr>
            )}
            {!loading &&
              tickets.map((t) => (
                <tr key={t.ticket_id}>
                  <td style={{ fontWeight: 800, whiteSpace: 'nowrap', color: '#1e3a5f' }}>
                    {t.ticket_id}
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{t.category}</div>
                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{t.department}</div>
                  </td>
                  <td style={{ maxWidth: 280 }}>
                    <div>{t.summary}</div>
                    {t.location && (
                      <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: 3 }}>
                        📍 {t.location}
                      </div>
                    )}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>{t.language_name || t.language}</td>
                  <td>
                    <span className={priorityBadgeClass(t.priority)}>{t.priority}</span>
                  </td>
                  <td>
                    <span className={statusBadgeClass(t.status)}>{t.status}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => openModal(t)}
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Ticket Detail & Status Update Modal */}
      {selectedTicket && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Manage ${selectedTicket.ticket_id}`}
          onClick={() => setSelectedTicket(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <h3 className="section-title" style={{ fontSize: '1.2rem' }}>
                  {selectedTicket.ticket_id}
                </h3>
                <p className="section-subtitle">
                  {selectedTicket.category} · {selectedTicket.department}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedTicket(null)}
              >
                Close
              </button>
            </div>

            <div className="summary-quote">{selectedTicket.transcript}</div>

            <div style={{ marginBottom: 12 }}>
              <button
                type="button"
                className="btn btn-voice btn-sm"
                onClick={() =>
                  speakText(
                    selectedTicket.voice_message || selectedTicket.voice_status_text || selectedTicket.summary,
                    `${selectedTicket.language || 'en'}-IN`
                  )
                }
              >
                <VolumeIcon size={15} />
                <span>Preview Citizen Voice Update</span>
              </button>
            </div>

            <form onSubmit={handleSaveStatus}>
              <div className="form-grid-2">
                <div className="field-group">
                  <label className="field-label" htmlFor="admin-status">
                    Update Status
                  </label>
                  <select
                    id="admin-status"
                    className="select-input"
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="admin-actor">
                    Updated By
                  </label>
                  <input
                    id="admin-actor"
                    type="text"
                    className="text-input"
                    value={actorName}
                    onChange={(e) => setActorName(e.target.value)}
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="admin-note">
                  Resolution / Action Note (included in voice update)
                </label>
                <textarea
                  id="admin-note"
                  className="text-area"
                  style={{ minHeight: 74 }}
                  value={updateNote}
                  placeholder="Enter action taken or officer assignment…"
                  onChange={(e) => setUpdateNote(e.target.value)}
                />
              </div>

              <div className="btn-row">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Save Status Update'}
                </button>
              </div>
            </form>

            {selectedTicket.formal_complaint && (
              <div style={{ marginTop: 16 }}>
                <span className="field-label">Generated Formal Complaint</span>
                <pre className="letter-box">{selectedTicket.formal_complaint}</pre>
              </div>
            )}

            {selectedTicket.audit_log?.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <span className="field-label">Audit Log</span>
                <ul className="timeline">
                  {selectedTicket.audit_log.map((entry, idx) => (
                    <li key={`${entry.timestamp}-${idx}`} className="timeline-item">
                      <span className="timeline-dot" />
                      <div className="timeline-title">{entry.status}</div>
                      <div className="timeline-meta">
                        {new Date(entry.timestamp).toLocaleString()} · {entry.actor}
                      </div>
                      <div className="timeline-note">{entry.note}</div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
