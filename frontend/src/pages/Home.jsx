import { useState } from 'react';
import { LanguagePicker } from '../components/LanguagePicker';
import { TicketCard } from '../components/TicketCard';
import { VoiceRecorder } from '../components/VoiceRecorder';
import { submitGrievance } from '../services/api';
import { speakText } from '../services/speech';
import { ShieldIcon } from '../components/Icons';

/**
 * Citizen Home page: Language selection → Voice recording → Structured confirmation.
 */
export function Home({ language, onChangeLanguage, onOfflineChange, onTicketCreated }) {
  const { ui, speechLocale } = language;
  const [step, setStep] = useState('language'); // 'language' | 'record' | 'confirm'
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState(null);

  const handleLanguageSelect = (code) => {
    onChangeLanguage(code);
    setStep('record');
  };

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      const { data, offline } = await submitGrievance(payload);
      onOfflineChange?.(offline);
      setCreatedTicket(data);
      setStep('confirm');
      onTicketCreated?.(data);
      if (data.voice_message) {
        speakText(data.voice_message, speechLocale);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartNew = () => {
    setCreatedTicket(null);
    setStep('record');
  };

  return (
    <div>
      <div className="privacy-strip">
        <ShieldIcon size={15} />
        <span>{ui.privacyBadge}</span>
      </div>

      <div className="step-pills" aria-label="Filing steps">
        <button
          type="button"
          className={`step-pill ${step === 'language' ? 'active' : 'done'}`}
          style={{ border: 'none' }}
          onClick={() => setStep('language')}
        >
          {ui.stepLanguage}
        </button>
        <button
          type="button"
          className={`step-pill ${step === 'record' ? 'active' : step === 'confirm' ? 'done' : ''}`}
          style={{ border: 'none' }}
          onClick={() => setStep('record')}
        >
          {ui.stepSpeak}
        </button>
        <span className={`step-pill ${step === 'confirm' ? 'active' : ''}`}>
          {ui.stepConfirm}
        </span>
      </div>

      {step === 'language' && (
        <LanguagePicker
          selectedCode={language.code}
          onSelect={handleLanguageSelect}
          ui={ui}
        />
      )}

      {step === 'record' && (
        <div>
          <VoiceRecorder
            language={language}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setStep('language')}
            >
              {ui.changeLanguage}: {language.nativeName}
            </button>
          </div>
        </div>
      )}

      {step === 'confirm' && createdTicket && (
        <TicketCard
          ticket={createdTicket}
          language={language}
          onReset={handleStartNew}
        />
      )}
    </div>
  );
}
