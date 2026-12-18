import { useEffect, useRef, useState } from 'react';
import {
  createSpeechRecognizer,
  isSpeechRecognitionSupported,
  speakText,
  stopSpeaking,
} from '../services/speech';
import { MicIcon, StopIcon, VolumeIcon } from './Icons';

function formatTimer(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Big pulsing microphone button + timer + live transcript + ephemeral audio capture (FR1).
 * Raw audio Blob is kept strictly in memory and cleared immediately after submit/reset.
 */
export function VoiceRecorder({ language, onSubmit, submitting }) {
  const { ui, speechLocale, greeting, samples } = language;
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [location, setLocation] = useState('');
  const [citizenName, setCitizenName] = useState('');
  const [error, setError] = useState('');
  const [speakingGuide, setSpeakingGuide] = useState(false);
  const [inputMode, setInputMode] = useState('voice');

  const timerRef = useRef(null);
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const audioBlobRef = useRef(null);

  const speechSupported = isSpeechRecognitionSupported();

  const cleanupStreams = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    mediaRecorderRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      cleanupStreams();
      stopSpeaking();
      audioBlobRef.current = null;
      chunksRef.current = [];
    };
  }, []);

  const stopRecording = () => {
    setIsRecording(false);
    cleanupStreams();
  };

  const startRecording = async () => {
    setError('');
    stopSpeaking();
    setSpeakingGuide(false);
    audioBlobRef.current = null;
    chunksRef.current = [];
    setSeconds(0);
    setInputMode('voice');

    // Start Web Speech API live transcription if supported
    let startedAny = false;
    if (speechSupported) {
      const recognizer = createSpeechRecognizer({
        locale: speechLocale,
        onResult: ({ combinedText }) => {
          setTranscript(combinedText);
        },
        onError: (errCode) => {
          if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
            setError('Microphone permission denied. Please allow mic access or type below.');
            stopRecording();
          }
        },
        onEnd: () => {
          // Keep timer/UI controlled by user tap unless already stopped
        },
      });
      if (recognizer) {
        recognitionRef.current = recognizer;
        try {
          recognizer.start();
          startedAny = true;
        } catch {
          // ignore duplicate start error
        }
      }
    }

    // Also capture ephemeral in-memory audio clip via MediaRecorder for FormData upload
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        if (typeof MediaRecorder !== 'undefined') {
          const recorder = new MediaRecorder(stream);
          mediaRecorderRef.current = recorder;
          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
          };
          recorder.onstop = () => {
            if (chunksRef.current.length > 0) {
              audioBlobRef.current = new Blob(chunksRef.current, { type: 'audio/webm' });
            }
          };
          recorder.start();
          startedAny = true;
        }
      } catch {
        if (!startedAny) {
          setError('Microphone unavailable. You can type your issue or pick a quick demo phrase below.');
          return;
        }
      }
    } else if (!startedAny) {
      setError(ui.micNotSupported);
      return;
    }

    setIsRecording(true);
    timerRef.current = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
  };

  const handleToggleMic = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleToggleGuide = () => {
    if (speakingGuide) {
      stopSpeaking();
      setSpeakingGuide(false);
    } else {
      setSpeakingGuide(true);
      speakText(greeting, speechLocale, {
        onEnd: () => setSpeakingGuide(false),
        onError: () => setSpeakingGuide(false),
      });
    }
  };

  const handleClear = () => {
    stopRecording();
    setTranscript('');
    setSeconds(0);
    setError('');
    audioBlobRef.current = null;
    chunksRef.current = [];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isRecording) stopRecording();

    const cleaned = transcript.trim();
    if (!cleaned && !audioBlobRef.current) {
      setError(ui.errorEmpty);
      return;
    }

    setError('');
    try {
      await onSubmit({
        audioBlob: audioBlobRef.current,
        transcript: cleaned,
        language: language.code,
        location: location.trim(),
        citizenName: citizenName.trim(),
        inputMode,
      });
      // Immediately clear in-memory audio reference after submission
      audioBlobRef.current = null;
      chunksRef.current = [];
    } catch (err) {
      setError(err.message || 'Could not submit complaint. Please try again.');
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="card-header">
        <div>
          <h2 className="section-title">{ui.stepSpeak}</h2>
          <p className="section-subtitle">{greeting}</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleToggleGuide}
        >
          <VolumeIcon size={16} />
          <span>{speakingGuide ? ui.stopAudio : ui.listenGuide}</span>
        </button>
      </div>

      <div className="mic-stage">
        <div className="mic-ring-wrap">
          <span className={`mic-ring ${isRecording ? 'pulsing' : ''}`} />
          <span className={`mic-ring delay ${isRecording ? 'pulsing' : ''}`} />
          <button
            type="button"
            className={`mic-btn ${isRecording ? 'recording' : ''}`}
            onClick={handleToggleMic}
            aria-label={isRecording ? ui.recordingNow : ui.tapToSpeak}
            aria-pressed={isRecording}
          >
            {isRecording ? <StopIcon size={40} /> : <MicIcon size={44} />}
          </button>
        </div>
        <div className="mic-label">{isRecording ? ui.recordingNow : ui.tapToSpeak}</div>
        {(isRecording || seconds > 0) && (
          <div className="mic-timer" aria-live="polite">
            {formatTimer(seconds)}
          </div>
        )}
        <p className="mic-hint">
          {speechSupported ? ui.speakClearly : ui.micNotSupported}
        </p>
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="grievance-transcript">
          {transcript ? ui.liveTranscriptLabel : ui.typeFallbackLabel}
        </label>
        <textarea
          id="grievance-transcript"
          className="text-area"
          value={transcript}
          placeholder={ui.typePlaceholder}
          onChange={(e) => {
            setTranscript(e.target.value);
            if (!isRecording) setInputMode('text_input');
          }}
        />
      </div>

      {samples?.length > 0 && (
        <div className="field-group">
          <span className="field-label">{ui.trySampleLabel}</span>
          <div className="sample-row">
            {samples.map((phrase) => (
              <button
                key={phrase}
                type="button"
                className="sample-chip"
                onClick={() => {
                  setTranscript(phrase);
                  setInputMode('voice_demo');
                  setError('');
                }}
              >
                “{phrase}”
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="form-grid-2">
        <div className="field-group">
          <label className="field-label" htmlFor="grievance-location">
            {ui.locationLabel}
          </label>
          <input
            id="grievance-location"
            type="text"
            className="text-input"
            value={location}
            placeholder={ui.locationPlaceholder}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="grievance-name">
            {ui.nameLabel}
          </label>
          <input
            id="grievance-name"
            type="text"
            className="text-input"
            value={citizenName}
            placeholder={ui.namePlaceholder}
            onChange={(e) => setCitizenName(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <div className="btn-row">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting}
        >
          {submitting ? ui.submittingBtn : ui.submitBtn}
        </button>
        {(transcript || seconds > 0) && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleClear}
            disabled={submitting}
          >
            {ui.reRecordBtn}
          </button>
        )}
      </div>
    </form>
  );
}
