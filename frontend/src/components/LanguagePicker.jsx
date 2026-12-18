import { LANGUAGES } from '../data/languages';
import { speakText } from '../services/speech';
import { VolumeIcon } from './Icons';

/**
 * Large native-script language picker for low-literacy accessibility (FR2).
 */
export function LanguagePicker({ selectedCode, onSelect, ui }) {
  const handleSelect = (lang) => {
    onSelect(lang.code);
    speakText(lang.greeting, lang.speechLocale);
  };

  return (
    <section className="card" aria-label={ui.stepLanguage}>
      <div className="card-header">
        <div>
          <h2 className="section-title">{ui.stepLanguage}</h2>
          <p className="section-subtitle">{ui.tagline}</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => speakText('Please choose your preferred language.', 'en-IN')}
          aria-label="Listen to language instructions"
        >
          <VolumeIcon size={16} />
          <span>{ui.listenGuide}</span>
        </button>
      </div>

      <div className="lang-grid" role="radiogroup" aria-label="Supported languages">
        {LANGUAGES.map((lang) => {
          const isSelected = lang.code === selectedCode;
          return (
            <button
              key={lang.code}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`lang-btn ${isSelected ? 'selected' : ''}`}
              onClick={() => handleSelect(lang)}
            >
              <span className="lang-native">{lang.nativeName}</span>
              <span className="lang-english">{lang.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
