import { useCallback, useEffect, useState } from 'react';
import {
  fetchAllGrievances,
  fetchStats,
  updateTicketStatus,
} from '../services/api';
import { stopSpeaking } from '../services/speech';
import { AdminGrievanceTable } from '../components/admin/AdminGrievanceTable';
import { AdminMetrics } from '../components/admin/AdminMetrics';
import { AdminTicketModal } from '../components/admin/AdminTicketModal';

/**
 * Loads admin data and coordinates the dashboard's filters and ticket actions.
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
      const [listResult, statsResult] = await Promise.all([
        fetchAllGrievances({
          search,
          status: statusFilter,
          priority: priorityFilter,
          category: categoryFilter,
        }, adminToken),
        fetchStats(adminToken),
      ]);
      onOfflineChange?.(listResult.offline || statsResult.offline);
      setTickets(listResult.data || []);
      setStats(statsResult.data || null);
      setRequestError('');
    } catch (error) {
      setTickets([]);
      setStats(null);
      setRequestError(error.message || 'Could not load admin data.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter, categoryFilter, adminToken, onOfflineChange]);

  useEffect(() => {
    loadData();
    return () => stopSpeaking();
  }, [loadData]);

  const openTicket = (ticket) => {
    setSelectedTicket(ticket);
    setNextStatus(ticket.status);
    setUpdateNote(ticket.resolution_note || '');
  };

  const handleSaveStatus = async (event) => {
    event.preventDefault();
    if (!selectedTicket) return;

    setSaving(true);
    try {
      const result = await updateTicketStatus(
        selectedTicket.ticket_id,
        {
          status: nextStatus,
          note: updateNote,
          actor: actorName,
        },
        adminToken
      );
      onOfflineChange?.(result.offline);
      if (result.data) {
        setSelectedTicket(result.data);
        await loadData();
      }
    } catch (error) {
      setRequestError(error.message || 'Could not update ticket status.');
    } finally {
      setSaving(false);
    }
  };

  const handleTokenSubmit = (event) => {
    event.preventDefault();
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
            onChange={(event) => setAdminTokenInput(event.target.value)}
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

      <AdminMetrics
        stats={stats}
        tickets={tickets}
        categoryEntries={categoryEntries}
        maxCategoryCount={maxCategoryCount}
      />

      <AdminGrievanceTable
        tickets={tickets}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        priorityFilter={priorityFilter}
        onPriorityFilterChange={setPriorityFilter}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        categoryEntries={categoryEntries}
        onManageTicket={openTicket}
      />

      <AdminTicketModal
        ticket={selectedTicket}
        nextStatus={nextStatus}
        onStatusChange={setNextStatus}
        updateNote={updateNote}
        onNoteChange={setUpdateNote}
        actorName={actorName}
        onActorNameChange={setActorName}
        saving={saving}
        onSaveStatus={handleSaveStatus}
        onClose={() => setSelectedTicket(null)}
      />
    </div>
  );
}
