/**
 * Browser Speech-to-Text (Web Speech API) and Text-to-Speech (speechSynthesis) utilities.
 * Keeps audio processing lightweight for low-end devices and respects user privacy.
 */

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported() {
  if (typeof window === 'undefined') return false;
  return 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
}

export function createSpeechRecognizer({ locale, onResult, onError, onEnd }) {
  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  if (!SpeechRecognition) return null;

  const recognition = new SpeechRecognition();
  recognition.lang = locale || 'en-IN';
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let finalTranscript = '';

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const piece = event.results[i][0]?.transcript || '';
      if (event.results[i].isFinal) {
        finalTranscript += piece + ' ';
      } else {
        interim += piece;
      }
    }
    onResult?.({
      finalText: finalTranscript.trim(),
      interimText: interim.trim(),
      combinedText: `${finalTranscript} ${interim}`.trim(),
    });
  };

  recognition.onerror = (event) => {
    onError?.(event.error || 'unknown');
  };

  recognition.onend = () => {
    onEnd?.();
  };

  return recognition;
}

export function speakText(text, locale = 'en-IN', { onStart, onEnd, onError } = {}) {
  if (!isSpeechSynthesisSupported() || !text) {
    onError?.('Speech synthesis unavailable');
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    utterance.rate = 0.94;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const langPrefix = locale.split('-')[0].toLowerCase();
    const exactMatch = voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase());
    const prefixMatch = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (exactMatch || prefixMatch) {
      utterance.voice = exactMatch || prefixMatch;
    }

    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onError?.('Playback interrupted');

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onError?.('Playback failed');
    return false;
  }
}

export function stopSpeaking() {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}
