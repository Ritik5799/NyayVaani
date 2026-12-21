import { statusBadgeClass } from '../TicketCard';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from './constants';

function priorityBadgeClass(priority) {
  const normalizedPriority = (priority || '').toLowerCase();
  if (normalizedPriority === 'high') return 'badge badge-high';
  if (normalizedPriority === 'low') return 'badge badge-low';
  return 'badge badge-medium';
}

export function AdminGrievanceTable({
  tickets,
  loading,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  categoryEntries,
  onManageTicket,
}) {
  return (
    <>
      <div className="filter-bar">
        <input
          type="text"
          className="text-input"
          placeholder="Search ticket ID, summary, location, department…"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          aria-label="Search grievances"
        />
        <select
          className="select-input"
          value={statusFilter}
          onChange={(event) => onStatusFilterChange(event.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        <select
          className="select-input"
          value={priorityFilter}
          onChange={(event) => onPriorityFilterChange(event.target.value)}
          aria-label="Filter by priority"
        >
          <option value="">All Priorities</option>
          {PRIORITY_OPTIONS.map((priority) => (
            <option key={priority} value={priority}>{priority}</option>
          ))}
        </select>
        <select
          className="select-input"
          value={categoryFilter}
          onChange={(event) => onCategoryFilterChange(event.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All Categories</option>
          {categoryEntries.map(([category]) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </div>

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
            {!loading && tickets.map((ticket) => (
              <tr key={ticket.ticket_id}>
                <td style={{ fontWeight: 800, whiteSpace: 'nowrap', color: '#1e3a5f' }}>
                  {ticket.ticket_id}
                </td>
                <td>
                  <div style={{ fontWeight: 700 }}>{ticket.category}</div>
                  <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{ticket.department}</div>
                </td>
                <td style={{ maxWidth: 280 }}>
                  <div>{ticket.summary}</div>
                  {ticket.location && (
                    <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: 3 }}>
                      📍 {ticket.location}
                    </div>
                  )}
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>{ticket.language_name || ticket.language}</td>
                <td>
                  <span className={priorityBadgeClass(ticket.priority)}>{ticket.priority}</span>
                </td>
                <td>
                  <span className={statusBadgeClass(ticket.status)}>{ticket.status}</span>
                </td>
                <td>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onManageTicket(ticket)}
                  >
                    Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
