import { speakText } from '../../services/speech';
import { VolumeIcon } from '../Icons';
import { STATUS_OPTIONS } from './constants';

export function AdminTicketModal({
  ticket,
  nextStatus,
  onStatusChange,
  updateNote,
  onNoteChange,
  actorName,
  onActorNameChange,
  saving,
  onSaveStatus,
  onClose,
}) {
  if (!ticket) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Manage ${ticket.ticket_id}`}
      onClick={onClose}
    >
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="card-header">
          <div>
            <h3 className="section-title" style={{ fontSize: '1.2rem' }}>
              {ticket.ticket_id}
            </h3>
            <p className="section-subtitle">
              {ticket.category} · {ticket.department}
            </p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="summary-quote">{ticket.transcript}</div>

        <div style={{ marginBottom: 12 }}>
          <button
            type="button"
            className="btn btn-voice btn-sm"
            onClick={() =>
              speakText(
                ticket.voice_message || ticket.voice_status_text || ticket.summary,
                `${ticket.language || 'en'}-IN`
              )
            }
          >
            <VolumeIcon size={15} />
            <span>Preview Citizen Voice Update</span>
          </button>
        </div>

        <form onSubmit={onSaveStatus}>
          <div className="form-grid-2">
            <div className="field-group">
              <label className="field-label" htmlFor="admin-status">
                Update Status
              </label>
              <select
                id="admin-status"
                className="select-input"
                value={nextStatus}
                onChange={(event) => onStatusChange(event.target.value)}
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>{status}</option>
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
                onChange={(event) => onActorNameChange(event.target.value)}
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
              onChange={(event) => onNoteChange(event.target.value)}
            />
          </div>

          <div className="btn-row">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save Status Update'}
            </button>
          </div>
        </form>

        {ticket.formal_complaint && (
          <div style={{ marginTop: 16 }}>
            <span className="field-label">Generated Formal Complaint</span>
            <pre className="letter-box">{ticket.formal_complaint}</pre>
          </div>
        )}

        {ticket.audit_log?.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <span className="field-label">Audit Log</span>
            <ul className="timeline">
              {ticket.audit_log.map((entry, index) => (
                <li key={`${entry.timestamp}-${index}`} className="timeline-item">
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
  );
}
