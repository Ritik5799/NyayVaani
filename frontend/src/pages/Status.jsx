import { useEffect, useState } from 'react';
import { fetchTicketStatus, getRecentTicketIds } from '../services/api';
import { speakText, stopSpeaking } from '../services/speech';
import { statusBadgeClass } from '../components/TicketCard';
import { SearchIcon, VolumeIcon } from '../components/Icons';

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

/**
 * Ticket status lookup page with native-language voice readout (FR5).
 */
export function Status({ language, onOfflineChange, initialTicketId = '' }) {
  const { ui, speechLocale } = language;
  const [ticketInput, setTicketInput] = useState(initialTicketId);
  const [loading, setLoading] = useState(false);
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState(false);
  const [recentIds, setRecentIds] = useState([]);

  useEffect(() => {
    setRecentIds(getRecentTicketIds());
    return () => stopSpeaking();
  }, []);

  const lookup = async (rawId) => {
    const id = (rawId ?? ticketInput).trim().toUpperCase();
    if (!id) return;
    setLoading(true);
    setError('');
    setTicket(null);
    stopSpeaking();
    setPlaying(false);

    try {
      const { data, offline } = await fetchTicketStatus(id);
      onOfflineChange?.(offline);
      if (!data) {
        setError(ui.noTicketFound);
      } else {
        setTicket(data);
        setRecentIds(getRecentTicketIds());
      }
    } catch (err) {
      setError(err.message || ui.noTicketFound);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    lookup(ticketInput);
  };

  const handleSpeakStatus = () => {
    if (!ticket) return;
    if (playing) {
      stopSpeaking();
      setPlaying(false);
      return;
    }
    const text = ticket.voice_status_text || `Ticket ${ticket.ticket_id} status is ${ticket.status}.`;
    setPlaying(true);
    speakText(text, speechLocale, {
      onEnd: () => setPlaying(false),
      onError: () => setPlaying(false),
    });
  };

  const suggestedIds = recentIds.length > 0 ? recentIds : ['NV-2026-1001', 'NV-2026-1002'];

  return (
    <div>
      <section className="card">
        <h2 className="section-title">{ui.statusHeading}</h2>
        <p className="section-subtitle">{ui.statusSubtitle}</p>

        <form onSubmit={handleSubmit} className="search-inline" style={{ marginTop: 14 }}>
          <input
            type="text"
            className="text-input"
            value={ticketInput}
            placeholder={ui.statusPlaceholder}
            onChange={(e) => setTicketInput(e.target.value.toUpperCase())}
            aria-label={ui.ticketIdLabel}
          />
          <button type="submit" className="btn btn-accent" disabled={loading}>
            <SearchIcon size={18} />
            <span>{loading ? ui.checkingBtn : ui.checkBtn}</span>
          </button>
        </form>

        <div style={{ marginTop: 14 }}>
          <span className="field-label" style={{ marginBottom: 4 }}>
            {ui.recentTickets}
          </span>
          <div className="chip-list">
            {suggestedIds.map((id) => (
              <button
                key={id}
                type="button"
                className="ticket-chip"
                onClick={() => {
                  setTicketInput(id);
                  lookup(id);
                }}
              >
                {id}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="error-banner" role="alert">
            {error}
          </div>
        )}
      </section>

      {ticket && (
        <section className="card" style={{ marginTop: 16 }}>
          <div className="ticket-hero">
            <div>
              <div className="ticket-id-label">{ui.ticketIdLabel}</div>
              <div className="ticket-id-value">{ticket.ticket_id}</div>
            </div>
            <span className={statusBadgeClass(ticket.status)}>{ticket.status}</span>
          </div>

          <div className="summary-quote">{ticket.summary}</div>

          <div className="btn-row" style={{ marginTop: 0, marginBottom: 16 }}>
            <button type="button" className="btn btn-voice" onClick={handleSpeakStatus}>
              <VolumeIcon size={18} />
              <span>{playing ? ui.stopAudio : ui.listenStatus}</span>
            </button>
          </div>

          <div className="meta-grid">
            <div className="meta-box">
              <div className="meta-label">{ui.categoryLabel}</div>
              <div className="meta-value">{ticket.category}</div>
            </div>
            <div className="meta-box">
              <div className="meta-label">{ui.departmentLabel}</div>
              <div className="meta-value">{ticket.department}</div>
            </div>
            <div className="meta-box">
              <div className="meta-label">{ui.slaLabel}</div>
              <div className="meta-value">{ticket.sla_label}</div>
            </div>
          </div>

          {ticket.audit_log?.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <h3 style={{ margin: 0, fontSize: '0.96rem', color: '#0f2036' }}>
                {ui.timelineHeading}
              </h3>
              <ul className="timeline">
                {ticket.audit_log.map((entry, idx) => (
                  <li key={`${entry.timestamp}-${idx}`} className="timeline-item">
                    <span className="timeline-dot" />
                    <div className="timeline-title">{entry.status}</div>
                    <div className="timeline-meta">
                      {formatDate(entry.timestamp)} · {entry.actor}
                    </div>
                    <div className="timeline-note">{entry.note}</div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
