import { useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { DashboardIcon, GlobeIcon, MicIcon } from './components/Icons';
import { getLanguageByCode, LANGUAGES } from './data/languages';
import { AdminDashboard } from './pages/AdminDashboard';
import { Home } from './pages/Home';
import { Status } from './pages/Status';
import { checkApiHealth } from './services/api';

const LANG_STORAGE_KEY = 'nyayvaani_language';

export function App() {
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'status' | 'admin'
  const [languageCode, setLanguageCode] = useState(() => {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY) || 'en';
    } catch {
      return 'en';
    }
  });
  const [apiOnline, setApiOnline] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);

  const language = getLanguageByCode(languageCode);
  const { ui } = language;

  useEffect(() => {
    checkApiHealth().then((online) => {
      setApiOnline(online);
      setOfflineMode(!online);
    });
  }, []);

  const handleLanguageChange = (code) => {
    setLanguageCode(code);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, code);
    } catch {
      // ignore
    }
  };

  const handleCycleLanguage = () => {
    const idx = LANGUAGES.findIndex((l) => l.code === languageCode);
    const next = LANGUAGES[(idx + 1) % LANGUAGES.length];
    handleLanguageChange(next.code);
  };

  const isAdmin = activeTab === 'admin';

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <button
            type="button"
            className="brand"
            onClick={() => setActiveTab('home')}
          >
            <span className="brand-mark">
              <MicIcon size={22} />
            </span>
            <span>
              <div className="brand-title">NyayVaani</div>
              <div className="brand-subtitle">{ui.tagline}</div>
            </span>
          </button>

          <div className="header-actions">
            <span className="status-chip" title="Backend connection status">
              <span className={`status-dot ${offlineMode || !apiOnline ? 'offline' : ''}`} />
              {offlineMode || !apiOnline ? ui.localModeBadge : ui.liveApiBadge}
            </span>

            {!isAdmin && (
              <button
                type="button"
                className="header-btn"
                onClick={handleCycleLanguage}
                aria-label="Switch language"
              >
                <GlobeIcon size={15} />
                <span>{language.nativeName}</span>
              </button>
            )}

            <button
              type="button"
              className={`header-btn ${isAdmin ? 'active' : ''}`}
              onClick={() => setActiveTab(isAdmin ? 'home' : 'admin')}
            >
              <DashboardIcon size={15} />
              <span>{isAdmin ? ui.navFile : ui.navAdmin}</span>
            </button>
          </div>
        </div>
      </header>

      <main className={`app-main ${isAdmin ? 'wide' : ''}`}>
        {(offlineMode || !apiOnline) && (
          <div className="offline-banner" role="status">
            {ui.offlineNotice}
          </div>
        )}

        {activeTab === 'home' && (
          <Home
            language={language}
            onChangeLanguage={handleLanguageChange}
            onOfflineChange={setOfflineMode}
          />
        )}

        {activeTab === 'status' && (
          <Status
            language={language}
            onOfflineChange={setOfflineMode}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboard onOfflineChange={setOfflineMode} />
        )}
      </main>

      {!isAdmin && (
        <BottomNav
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          ui={ui}
        />
      )}
    </div>
  );
}

export default App;
