import { useEffect, useState } from 'react';
import { submitFeedback } from '../services/api';
import { speakText, stopSpeaking } from '../services/speech';
import {
  CheckIcon,
  CopyIcon,
  FileTextIcon,
  PrinterIcon,
  ShieldIcon,
  StarIcon,
  VolumeIcon,
} from './Icons';

function priorityBadgeClass(priority) {
  const p = (priority || '').toLowerCase();
  if (p === 'high') return 'badge badge-high';
  if (p === 'low') return 'badge badge-low';
  return 'badge badge-medium';
}

export function statusBadgeClass(status) {
  const s = (status || '').toLowerCase().replace(/\s+/g, '-');
  return `badge badge-status-${s || 'submitted'}`;
}

/**
 * Structured complaint confirmation card with native-language audio playback (FR4, FR5).
 */
export function TicketCard({ ticket, language, onReset }) {
  const { ui, speechLocale } = language;
  const [copied, setCopied] = useState(false);
  const [showLetter, setShowLetter] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [rating, setRating] = useState(ticket.feedback?.rating || 0);
  const [feedbackSent, setFeedbackSent] = useState(Boolean(ticket.feedback));

  const voiceScript = ticket.voice_message || ticket.voice_status_text || '';

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ticket.ticket_id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSpeak = () => {
    if (playing) {
      stopSpeaking();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    speakText(voiceScript, speechLocale, {
      onEnd: () => setPlaying(false),
      onError: () => setPlaying(false),
    });
  };

  const handleRate = async (value) => {
    setRating(value);
    setFeedbackSent(true);
    await submitFeedback(ticket.ticket_id, value);
  };

  return (
    <section className="card" aria-label={ui.stepConfirm}>
      <div className="ticket-hero">
        <div>
          <div className="ticket-id-label">{ui.ticketIdLabel}</div>
          <div className="ticket-id-value">{ticket.ticket_id}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className={statusBadgeClass(ticket.status)}>{ticket.status}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopy}>
            {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
            <span>{copied ? ui.copiedBtn : ui.copyBtn}</span>
          </button>
        </div>
      </div>

      {ticket.audio_discarded && (
        <div className="privacy-strip">
          <ShieldIcon size={15} />
          <span>{ui.privacyBadge}</span>
        </div>
      )}

      <div className="summary-quote">{ticket.summary}</div>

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
          <div className="meta-label">{ui.priorityLabel}</div>
          <div className="meta-value">
            <span className={priorityBadgeClass(ticket.priority)}>{ticket.priority}</span>
          </div>
        </div>
        <div className="meta-box">
          <div className="meta-label">{ui.slaLabel}</div>
          <div className="meta-value">{ticket.sla_label}</div>
        </div>
        <div className="meta-box">
          <div className="meta-label">{ui.confidenceLabel}</div>
          <div className="meta-value">{Math.round((ticket.confidence || 0.85) * 100)}%</div>
        </div>
        <div className="meta-box">
          <div className="meta-label">Processing Time</div>
          <div className="meta-value">{ticket.processing_ms ? `${ticket.processing_ms} ms` : '< 1 s'}</div>
        </div>
      </div>

      <div className="btn-row">
        <button type="button" className="btn btn-voice" onClick={handleSpeak}>
          <VolumeIcon size={18} />
          <span>{playing ? ui.stopAudio : ui.playConfirmation}</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setShowLetter((prev) => !prev)}
        >
          <FileTextIcon size={16} />
          <span>{showLetter ? ui.hideFormalLetter : ui.viewFormalLetter}</span>
        </button>
      </div>

      {showLetter && (
        <div>
          <pre className="letter-box">{ticket.formal_complaint}</pre>
          <div className="btn-row" style={{ marginTop: 10 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => window.print()}
            >
              <PrinterIcon size={15} />
              <span>{ui.printLetter}</span>
            </button>
          </div>
        </div>
      )}

      <div className="feedback-box">
        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f2036' }}>
          {feedbackSent ? ui.feedbackThanks : ui.feedbackQuestion}
        </div>
        <div className="star-row" role="group" aria-label={ui.feedbackQuestion}>
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              className={`star-btn ${value <= rating ? 'active' : ''}`}
              onClick={() => handleRate(value)}
              aria-label={`Rate ${value} out of 5`}
            >
              <StarIcon size={20} filled={value <= rating} />
            </button>
          ))}
        </div>
      </div>

      {onReset && (
        <div className="btn-row">
          <button type="button" className="btn btn-primary" onClick={onReset}>
            {ui.newComplaintBtn}
          </button>
        </div>
      )}
    </section>
  );
}
