/**
 * API service for NyayVaani.
 * Handles FormData voice uploads, text fallback, ticket status lookup, feedback, and admin actions.
 * Includes a seamless local fallback cache when the backend API is temporarily unreachable
 * (helpful for low-connectivity demos and offline testing).
 */

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const RECENT_TICKETS_KEY = 'nyayvaani_recent_tickets';
const OFFLINE_TICKETS_KEY = 'nyayvaani_offline_tickets';

function apiUrl(path) {
  return `${API_BASE}${path}`;
}

async function responseError(res) {
  const errorData = await res.json().catch(() => ({}));
  return new Error(errorData.detail || `Server error (${res.status})`);
}

export function getRecentTicketIds() {
  try {
    const raw = localStorage.getItem(RECENT_TICKETS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveRecentTicketId(ticketId) {
  try {
    const current = getRecentTicketIds().filter((id) => id !== ticketId);
    const updated = [ticketId, ...current].slice(0, 6);
    localStorage.setItem(RECENT_TICKETS_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
}

function getOfflineTickets() {
  try {
    const raw = localStorage.getItem(OFFLINE_TICKETS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [
    {
      ticket_id: 'NV-2026-1001',
      status: 'In Progress',
      language: 'hi',
      language_name: 'हिन्दी',
      transcript: 'हमारे वार्ड 12 में पिछले तीन दिन से पीने का पानी नहीं आ रहा है और हैंडपंप भी खराब है।',
      category: 'Water Supply & Sanitation',
      confidence: 0.91,
      priority: 'High',
      department: 'Municipal Water Board (Jal Board)',
      authority_title: 'The Executive Engineer, Municipal Water Supply & Sanitation Department',
      sla_label: '48 hours',
      summary: 'No drinking water supply for 3 days and non-functional handpump reported in Ward 12.',
      formal_complaint:
        'Ticket Reference: NV-2026-1001\nCategory: Water Supply & Sanitation\nDepartment: Municipal Water Board (Jal Board)\nPriority: High\n\nReported Issue:\n"हमारे वार्ड 12 में पिछले तीन दिन से पीने का पानी नहीं आ रहा है और हैंडपंप भी खराब है।"',
      voice_message:
        'आपकी शिकायत दर्ज कर ली गई है। आपका टिकट नंबर NV-2026-1001 है। इसे जल बोर्ड विभाग को भेजा गया है।',
      voice_status_text:
        'टिकट NV-2026-1001 पर Municipal Water Board (Jal Board) द्वारा कार्य प्रगति पर है। Update note: Junior Engineer assigned for pipeline inspection.',
      location: 'Ward 12, Rampur',
      created_at: '2026-12-18T08:30:00+00:00',
      updated_at: '2026-12-18T11:15:00+00:00',
      processing_ms: 142,
      audio_discarded: true,
      resolution_note: 'Junior Engineer assigned for pipeline inspection.',
      audit_log: [
        {
          timestamp: '2026-12-18T08:30:00+00:00',
          status: 'Submitted',
          note: 'Grievance submitted via voice.',
          actor: 'NyayVaani AI',
        },
        {
          timestamp: '2026-12-18T11:15:00+00:00',
          status: 'In Progress',
          note: 'Junior Engineer assigned for pipeline inspection.',
          actor: 'Jal Board Officer',
        },
      ],
      feedback: { rating: 5, comment: 'Very easy to speak in Hindi.', submitted_at: '2026-12-18T08:32:00+00:00' },
    },
    {
      ticket_id: 'NV-2026-1002',
      status: 'Assigned',
      language: 'en',
      language_name: 'English',
      transcript: 'There has been no electricity on Station Road since last night after the transformer sparked.',
      category: 'Electricity & Power',
      confidence: 0.94,
      priority: 'High',
      department: 'State Electricity Board (DISCOM)',
      authority_title: 'The Assistant Engineer, Local Electricity Distribution Office',
      sla_label: '24 hours',
      summary: 'Power outage on Station Road following a sparking transformer.',
      formal_complaint:
        'Ticket Reference: NV-2026-1002\nCategory: Electricity & Power\nDepartment: State Electricity Board (DISCOM)\nPriority: High\n\nReported Issue:\n"There has been no electricity on Station Road since last night after the transformer sparked."',
      voice_message:
        'Your complaint has been registered under ticket number NV-2026-1002. It has been routed to the State Electricity Board.',
      voice_status_text:
        'Ticket NV-2026-1002 has been assigned to an officer in State Electricity Board (DISCOM).',
      location: 'Station Road, Sector 4',
      created_at: '2026-12-18T13:10:00+00:00',
      updated_at: '2026-12-18T14:00:00+00:00',
      processing_ms: 98,
      audio_discarded: true,
      resolution_note: 'Forwarded to electrical maintenance crew.',
      audit_log: [
        {
          timestamp: '2026-12-18T13:10:00+00:00',
          status: 'Submitted',
          note: 'Grievance submitted via voice.',
          actor: 'NyayVaani AI',
        },
        {
          timestamp: '2026-12-18T14:00:00+00:00',
          status: 'Assigned',
          note: 'Forwarded to electrical maintenance crew.',
          actor: 'Control Room',
        },
      ],
      feedback: null,
    },
  ];
}

function saveOfflineTickets(list) {
  try {
    localStorage.setItem(OFFLINE_TICKETS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

function localClassify(text) {
  const lower = (text || '').toLowerCase();
  const rules = [
    ['Water Supply & Sanitation', 'Municipal Water Board (Jal Board)', '48 hours', ['water', 'tap', 'pipeline', 'पानी', 'जल', 'জল', 'পানি', 'पाणी', 'தண்ணீர்', 'నీరు']],
    ['Electricity & Power', 'State Electricity Board (DISCOM)', '24 hours', ['electricity', 'power', 'transformer', 'light', 'बिजली', 'বিদ্যুৎ', 'वीज', 'மின்சாரம்', 'విద్యుత్']],
    ['Roads & Infrastructure', 'Public Works Department (PWD)', '5 days', ['road', 'pothole', 'bridge', 'सड़क', 'गड्ढ', 'রাস্তা', 'रस्ता', 'खड्डे', 'சாலை', 'రోడ్డు']],
    ['Healthcare & Hospitals', 'District Health Department', '24 hours', ['hospital', 'doctor', 'medicine', 'अस्पताल', 'হাসপাতাল', 'रुग्णालय', 'மருத்துவமனை', 'ఆసుపత్రి']],
    ['Waste Management & Cleanliness', 'Municipal Sanitation Department', '48 hours', ['garbage', 'waste', 'smell', 'कचरा', 'गंदगी', 'আবর্জনা', 'குப்பை', 'చెత్త']],
    ['Ration & Welfare Schemes', 'Food & Civil Supplies Department', '3 days', ['ration', 'pension', 'राशन', 'রেশন', 'रेशन', 'ரேஷன்', 'రేషన్']],
    ['Public Safety & Police', 'Local Police & District Administration', '12 hours', ['police', 'theft', 'unsafe', 'पुलिस', 'चोरी', 'পুলিশ', 'पोलिस', 'காவல்', 'పోలీసు']],
    ['Education & Schools', 'District Education Office', '4 days', ['school', 'teacher', 'स्कूल', 'স্কুল', 'शाळा', 'பள்ளி', 'పాఠశాల']],
  ];
  for (const [category, department, sla_label, words] of rules) {
    if (words.some((w) => lower.includes(w))) {
      const priority = /urgent|spark|no water|days|theft|तुरंत|तीन दिन|चिंगारी|গর্ত|खड्डे/.test(lower) ? 'High' : 'Medium';
      return { category, department, sla_label, priority, confidence: 0.88 };
    }
  }
  return {
    category: 'General Civic Issue',
    department: 'District Public Grievance Cell',
    sla_label: '3 days',
    priority: 'Medium',
    confidence: 0.62,
  };
}

export async function checkApiHealth() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(apiUrl('/health'), { signal: controller.signal });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

export async function submitGrievance({
  audioBlob,
  transcript,
  language,
  location,
  citizenName,
  inputMode = 'voice',
}) {
  const formData = new FormData();
  formData.append('language', language || 'en');
  formData.append('transcript', transcript || '');
  formData.append('location', location || '');
  formData.append('citizen_name', citizenName || '');
  formData.append('input_mode', inputMode);
  if (audioBlob) {
    formData.append('audio', audioBlob, 'grievance.webm');
  }

  try {
    const res = await fetch(apiUrl('/api/grievances/voice'), {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || `Server error (${res.status})`);
    }
    const data = await res.json();
    saveRecentTicketId(data.ticket_id);
    return { data, offline: false };
  } catch (err) {
    if (err instanceof TypeError || err.message.includes('Failed to fetch')) {
      // Offline preview fallback (keeps UI demonstrable without running server)
      const list = getOfflineTickets();
      const ticket_id = `NV-${new Date().getFullYear()}-${1001 + list.length}`;
      const cls = localClassify(transcript);
      const now = new Date().toISOString();
      const record = {
        ticket_id,
        status: 'Submitted',
        language,
        language_name: language.toUpperCase(),
        transcript,
        category: cls.category,
        confidence: cls.confidence,
        priority: cls.priority,
        department: cls.department,
        authority_title: `Nodal Officer, ${cls.department}`,
        sla_label: cls.sla_label,
        summary: transcript.slice(0, 160),
        formal_complaint: `Date: ${now.slice(0, 10)}\nTicket Reference: ${ticket_id}\n\nTo,\n${cls.department}\n\nSubject: ${cls.priority} Priority Grievance — ${cls.category}\n\nLocation: ${location || 'Not specified'}\nReported Issue:\n"${transcript}"\n\nNote: Audio discarded immediately after transcription.`,
        voice_message: `Your complaint has been registered under ticket number ${ticket_id}. It has been routed to ${cls.department}.`,
        voice_status_text: `Ticket ${ticket_id} has been submitted and is awaiting review at ${cls.department}.`,
        location: location || null,
        citizen_name: citizenName || null,
        created_at: now,
        updated_at: now,
        processing_ms: 85,
        audio_discarded: true,
        input_mode: inputMode,
        audit_log: [
          {
            timestamp: now,
            status: 'Submitted',
            note: `Offline preview submission routed to ${cls.department}. Audio discarded.`,
            actor: 'NyayVaani Local',
          },
        ],
        feedback: null,
      };
      saveOfflineTickets([record, ...list]);
      saveRecentTicketId(ticket_id);
      return { data: record, offline: true };
    }
    throw err;
  }
}

export async function fetchTicketStatus(ticketId) {
  const normalized = (ticketId || '').trim().toUpperCase();
  if (!normalized) throw new Error('Please enter a valid ticket ID.');

  try {
    const res = await fetch(apiUrl(`/api/grievances/${encodeURIComponent(normalized)}`));
    if (res.status === 404) return { data: null, offline: false };
    if (!res.ok) throw new Error(`Server error (${res.status})`);
    const data = await res.json();
    saveRecentTicketId(data.ticket_id);
    return { data, offline: false };
  } catch (err) {
    if (err instanceof TypeError || err.message.includes('Failed to fetch')) {
      const match = getOfflineTickets().find((t) => t.ticket_id === normalized);
      return { data: match || null, offline: true };
    }
    throw err;
  }
}

function adminHeaders(token) {
  const normalizedToken = token?.trim();
  return normalizedToken ? { 'X-Admin-Token': normalizedToken } : {};
}

export async function fetchAllGrievances(filters = {}, adminToken = '') {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.category) params.set('category', filters.category);
  if (filters.priority) params.set('priority', filters.priority);
  if (filters.search) params.set('search', filters.search);
  const query = params.toString() ? `?${params.toString()}` : '';

  try {
    const res = await fetch(apiUrl(`/api/grievances${query}`), {
      headers: adminHeaders(adminToken),
    });
    if (!res.ok) throw await responseError(res);
    return { data: await res.json(), offline: false };
  } catch (err) {
    if (err instanceof TypeError || err.message.includes('Failed to fetch')) {
      let list = getOfflineTickets();
      if (filters.status) list = list.filter((t) => t.status === filters.status);
      if (filters.category) list = list.filter((t) => t.category === filters.category);
      if (filters.priority) list = list.filter((t) => t.priority === filters.priority);
      if (filters.search) {
        const q = filters.search.toLowerCase();
        list = list.filter((t) =>
          `${t.ticket_id} ${t.summary} ${t.category} ${t.department}`.toLowerCase().includes(q)
        );
      }
      return { data: list, offline: true };
    }
    throw err;
  }
}

export async function updateTicketStatus(ticketId, { status, note, actor }, adminToken = '') {
  try {
    const res = await fetch(apiUrl(`/api/grievances/${encodeURIComponent(ticketId)}/status`), {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...adminHeaders(adminToken),
      },
      body: JSON.stringify({ status, note, actor }),
    });
    if (!res.ok) throw await responseError(res);
    return { data: await res.json(), offline: false };
  } catch (err) {
    if (err instanceof TypeError || err.message.includes('Failed to fetch')) {
      const list = getOfflineTickets();
      const idx = list.findIndex((t) => t.ticket_id === ticketId);
      if (idx === -1) return { data: null, offline: true };
      const now = new Date().toISOString();
      const updated = {
        ...list[idx],
        status,
        resolution_note: note || `Status updated to ${status}.`,
        updated_at: now,
        voice_status_text: `Ticket ${ticketId} is now ${status}. ${note || ''}`.trim(),
        audit_log: [
          ...(list[idx].audit_log || []),
          { timestamp: now, status, note: note || `Updated to ${status}.`, actor: actor || 'Authority Admin' },
        ],
      };
      list[idx] = updated;
      saveOfflineTickets(list);
      return { data: updated, offline: true };
    }
    throw err;
  }
}

export async function submitFeedback(ticketId, rating, comment = '') {
  try {
    const res = await fetch(apiUrl(`/api/grievances/${encodeURIComponent(ticketId)}/feedback`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating, comment }),
    });
    if (!res.ok) throw new Error(`Server error (${res.status})`);
    return { data: await res.json(), offline: false };
  } catch {
    const list = getOfflineTickets();
    const idx = list.findIndex((t) => t.ticket_id === ticketId);
    if (idx !== -1) {
      list[idx].feedback = { rating, comment, submitted_at: new Date().toISOString() };
      saveOfflineTickets(list);
      return { data: list[idx], offline: true };
    }
    return { data: null, offline: true };
  }
}

export async function fetchStats(adminToken = '') {
  try {
    const res = await fetch(apiUrl('/api/stats'), {
      headers: adminHeaders(adminToken),
    });
    if (!res.ok) throw await responseError(res);
    return { data: await res.json(), offline: false };
  } catch (err) {
    if (!(err instanceof TypeError) && !err.message.includes('Failed to fetch')) {
      throw err;
    }
    const list = getOfflineTickets();
    const by_status = {};
    const by_category = {};
    const ratings = [];
    for (const r of list) {
      by_status[r.status] = (by_status[r.status] || 0) + 1;
      by_category[r.category] = (by_category[r.category] || 0) + 1;
      if (r.feedback?.rating) ratings.push(r.feedback.rating);
    }
    return {
      data: {
        total_grievances: list.length,
        by_status,
        by_category,
        avg_processing_ms: list.length ? Math.round(list.reduce((a, b) => a + (b.processing_ms || 100), 0) / list.length) : 0,
        resolution_rate: list.length ? Math.round(((by_status.Resolved || 0) / list.length) * 1000) / 10 : 0,
        avg_satisfaction: ratings.length ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10 : null,
        feedback_count: ratings.length,
        storage_backend: 'offline-preview',
      },
      offline: true,
    };
  }
}
