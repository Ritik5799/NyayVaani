import { useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { DashboardIcon, GlobeIcon, MicIcon, ShieldIcon } from './components/Icons';
import { LANGUAGES } from './data/languages';
import { AdminDashboard } from './pages/AdminDashboard';
import { Home } from './pages/Home';
import { Status } from './pages/Status';
import { checkApiHealth } from './services/api';
import { stopSpeaking } from './services/speech';

export function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [languageCode, setLanguageCode] = useState('en');
  const [apiOnline, setApiOnline] = useState(null);
  const [offlineMode, setOfflineMode] = useState(false);
  const [adminToken, setAdminToken] = useState('');

  const language =
    LANGUAGES.find((item) => item.code === languageCode) || LANGUAGES[0];

  useEffect(() => {
    let cancelled = false;
    checkApiHealth().then((online) => {
      if (!cancelled) setApiOnline(online);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const changeTab = (tab) => {
    stopSpeaking();
    setActiveTab(tab);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <button
            type="button"
            className="brand"
            onClick={() => changeTab('home')}
            aria-label="NyayVaani home"
          >
            <span className="brand-mark">
              <MicIcon size={24} />
            </span>
            <span>
              <span className="brand-title">NyayVaani</span>
              <span className="brand-subtitle">{language.ui.tagline}</span>
            </span>
          </button>

          <div className="header-actions">
            <span className={`status-chip ${apiOnline === false ? '' : ''}`}>
              <span className={`status-dot ${offlineMode || apiOnline === false ? 'offline' : ''}`} />
              {offlineMode || apiOnline === false
                ? language.ui.localModeBadge
                : apiOnline === true
                  ? language.ui.liveApiBadge
                  : 'Checking API…'}
            </span>
            <button
              type="button"
              className={`header-btn ${activeTab === 'status' ? 'active' : ''}`}
              onClick={() => changeTab('status')}
            >
              <GlobeIcon size={16} />
              <span>{language.nativeName}</span>
            </button>
            <button
              type="button"
              className={`header-btn ${activeTab === 'admin' ? 'active' : ''}`}
              onClick={() => changeTab('admin')}
            >
              <DashboardIcon size={16} />
              <span>{language.ui.navAdmin}</span>
            </button>
          </div>
        </div>
      </header>

      <main className={`app-main ${activeTab === 'admin' ? 'wide' : ''}`}>
        {offlineMode && activeTab !== 'admin' && (
          <div className="offline-banner" role="status">
            <ShieldIcon size={16} />
            <span>{language.ui.offlineNotice}</span>
          </div>
        )}

        {activeTab === 'home' && (
          <Home
            language={language}
            onChangeLanguage={setLanguageCode}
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
          <AdminDashboard
            adminToken={adminToken}
            onAdminTokenChange={setAdminToken}
            onOfflineChange={setOfflineMode}
          />
        )}
      </main>

      {activeTab !== 'admin' && (
        <BottomNav
          activeTab={activeTab}
          onChangeTab={changeTab}
          ui={language.ui}
        />
      )}
    </div>
  );
}

export default App;
