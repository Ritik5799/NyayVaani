import { MicIcon, SearchIcon } from './Icons';

/**
 * Accessible 2-tab bottom navigation for citizens: File Complaint | Check Status.
 */
export function BottomNav({ activeTab, onChangeTab, ui }) {
  return (
    <nav className="bottom-nav" aria-label="Primary citizen navigation">
      <div className="bottom-nav-inner">
        <button
          type="button"
          className={`nav-tab ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => onChangeTab('home')}
          aria-current={activeTab === 'home' ? 'page' : undefined}
        >
          <MicIcon size={22} />
          <span>{ui.navFile}</span>
        </button>
        <button
          type="button"
          className={`nav-tab ${activeTab === 'status' ? 'active' : ''}`}
          onClick={() => onChangeTab('status')}
          aria-current={activeTab === 'status' ? 'page' : undefined}
        >
          <SearchIcon size={22} />
          <span>{ui.navStatus}</span>
        </button>
      </div>
    </nav>
  );
}
