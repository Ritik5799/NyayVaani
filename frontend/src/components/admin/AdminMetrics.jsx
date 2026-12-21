export function AdminMetrics({ stats, tickets, categoryEntries, maxCategoryCount }) {
  return (
    <>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Grievances</div>
          <div className="kpi-value">{stats?.total_grievances ?? tickets.length}</div>
          <div className="kpi-sub">Audio stored: 0 files</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Resolution Rate</div>
          <div className="kpi-value">{stats?.resolution_rate ?? 0}%</div>
          <div className="kpi-sub">{stats?.by_status?.Resolved ?? 0} resolved</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Avg Processing</div>
          <div className="kpi-value">
            {stats?.avg_processing_ms ? `${Math.round(stats.avg_processing_ms)} ms` : '—'}
          </div>
          <div className="kpi-sub">Target: under 5,000 ms</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Citizen Rating</div>
          <div className="kpi-value">
            {stats?.avg_satisfaction ? `${stats.avg_satisfaction}/5` : '—'}
          </div>
          <div className="kpi-sub">{stats?.feedback_count ?? 0} feedback responses</div>
        </div>
      </div>

      {categoryEntries.length > 0 && (
        <section className="card" style={{ marginBottom: 18, padding: 18 }}>
          <h3 style={{ margin: 0, fontSize: '0.96rem', color: '#0f2036' }}>
            Grievances by Category
          </h3>
          <div className="admin-bars">
            {categoryEntries.map(([category, count]) => (
              <div key={category} className="bar-row">
                <span style={{ fontWeight: 600, color: '#334155' }}>{category}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${(count / maxCategoryCount) * 100}%` }}
                  />
                </div>
                <strong style={{ textAlign: 'right' }}>{count}</strong>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
