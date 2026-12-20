import { useState, useRef } from "react";
import { Mic, Square, Volume2, CheckCircle, Search, Globe } from "lucide-react";

const LANGUAGES = [
  { code: "hi", label: "हिन्दी", sub: "Hindi" },
  { code: "en", label: "English", sub: "English" },
  { code: "bn", label: "বাংলা", sub: "Bengali" },
  { code: "mr", label: "मराठी", sub: "Marathi" },
];

export default function App() {
  const [tab, setTab] = useState("submit");
  const [lang, setLang] = useState("hi");
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [ticket, setTicket] = useState(null);
  const [ticketQuery, setTicketQuery] = useState("");
  const [statusResult, setStatusResult] = useState(null);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    setTicket(null);
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    chunksRef.current = [];

    recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
    recorder.onstop = async () => {
      const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
      stream.getTracks().forEach((t) => t.stop());
      await submitVoiceGrievance(audioBlob);
    };

    recorder.start();
    mediaRecorderRef.current = recorder;
    setRecording(true);
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const submitVoiceGrievance = async (audioBlob) => {
    setProcessing(true);
    try {
      const formData = new FormData();
      formData.append("audio", audioBlob, "grievance.webm");
      formData.append("language", lang);

      // Replace with your real backend endpoint
      // const res = await fetch("/api/v1/grievance/submit", { method: "POST", body: formData });
      // const data = await res.json();

      // Mock response matching your API schema (under 5s target)
      await new Promise((r) => setTimeout(r, 1200));
      setTicket({
        ticket_id: "AWZ-2026-1042",
        category: "Water Supply",
        summary: "No municipal water supply in Ward 4 for the past 3 days.",
        priority: "High",
        status: "Submitted",
        audio_url: "", // TTS audio URL from backend
      });
    } finally {
      setProcessing(false);
    }
  };

  const playVoiceUpdate = (text) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === "hi" ? "hi-IN" : lang === "bn" ? "bn-IN" : lang === "mr" ? "mr-IN" : "en-IN";
      window.speechSynthesis.speak(utterance);
    }
  };

  const checkStatus = async () => {
    if (!ticketQuery.trim()) return;
    // Replace with: fetch(`/api/v1/grievance/${ticketQuery}/status`)
    setStatusResult({
      ticket_id: ticketQuery.toUpperCase(),
      category: "Water Supply",
      status: "In Progress",
      message: "Your complaint has been routed to the Ward 4 Water Department.",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-indigo-700 text-white px-5 py-4 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Awaaz</h1>
          <p className="text-xs text-indigo-100">Speak your issue • Instant complaint</p>
        </div>
        <Globe className="w-6 h-6 text-indigo-200" />
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-md w-full mx-auto p-5 flex flex-col gap-6">
        {tab === "submit" ? (
          <>
            {/* Language Picker (FR2) */}
            <section>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Select Language
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => setLang(l.code)}
                    className={`py-3 px-4 rounded-xl border-2 text-left transition ${
                      lang === l.code
                        ? "border-indigo-600 bg-indigo-50 text-indigo-900"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    <div className="text-lg font-bold leading-tight">{l.label}</div>
                    <div className="text-xs text-slate-500">{l.sub}</div>
                  </button>
                ))}
              </div>
            </section>

            {/* Voice-First Action Area (FR1) */}
            <section className="flex flex-col items-center justify-center py-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
              <button
                onClick={recording ? stopRecording : startRecording}
                disabled={processing}
                className={`w-32 h-32 rounded-full flex items-center justify-center text-white shadow-lg transition transform active:scale-95 ${
                  recording
                    ? "bg-red-600 animate-pulse"
                    : processing
                    ? "bg-slate-400"
                    : "bg-indigo-600 hover:bg-indigo-700"
                }`}
                aria-label={recording ? "Stop recording" : "Start recording"}
              >
                {recording ? <Square className="w-12 h-12" /> : <Mic className="w-14 h-14" />}
              </button>

              <p className="mt-5 text-base font-semibold text-slate-800">
                {processing
                  ? "Creating your complaint..."
                  : recording
                  ? "Listening... Tap to stop"
                  : "Tap mic & speak your issue"}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Audio is deleted right after filing
              </p>
            </section>

            {/* Structured Ticket Confirmation (FR3, FR4, FR5) */}
            {ticket && (
              <section className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-emerald-800 font-bold">
                  <CheckCircle className="w-5 h-5" />
                  <span>Ticket Filed: {ticket.ticket_id}</span>
                </div>
                <div className="text-sm text-slate-700 space-y-1">
                  <p>
                    <span className="font-semibold">Category:</span> {ticket.category}
                  </p>
                  <p>
                    <span className="font-semibold">Summary:</span> {ticket.summary}
                  </p>
                  <p>
                    <span className="font-semibold">Status:</span> {ticket.status}
                  </p>
                </div>
                <button
                  onClick={() =>
                    playVoiceUpdate(
                      `Your complaint ${ticket.ticket_id} under ${ticket.category} has been submitted.`
                    )
                  }
                  className="w-full py-2.5 px-4 bg-emerald-700 text-white rounded-xl font-medium flex items-center justify-center gap-2"
                >
                  <Volume2 className="w-5 h-5" />
                  Listen to Confirmation
                </button>
              </section>
            )}
          </>
        ) : (
          /* Status Tracking Tab (FR5) */
          <section className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <label className="text-sm font-semibold text-slate-700 block">
                Enter Ticket ID
              </label>
              <div className="flex gap-2">
                <input
                  value={ticketQuery}
                  onChange={(e) => setTicketQuery(e.target.value)}
                  placeholder="AWZ-2026-1042"
                  className="flex-1 px-4 py-3 border border-slate-300 rounded-xl text-base uppercase"
                />
                <button
                  onClick={checkStatus}
                  className="px-4 bg-indigo-600 text-white rounded-xl flex items-center justify-center"
                >
                  <Search className="w-5 h-5" />
                </button>
              </div>
            </div>

            {statusResult && (
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-900">{statusResult.ticket_id}</span>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                    {statusResult.status}
                  </span>
                </div>
                <p className="text-sm text-slate-600">{statusResult.message}</p>
                <button
                  onClick={() => playVoiceUpdate(statusResult.message)}
                  className="w-full py-2.5 px-4 bg-indigo-600 text-white rounded-xl font-medium flex items-center justify-center gap-2"
                >
                  <Volume2 className="w-5 h-5" />
                  Listen to Status
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Simple 2-Tab Bottom Navigation */}
      <nav className="bg-white border-t border-slate-200 grid grid-cols-2 max-w-md w-full mx-auto">
        <button
          onClick={() => setTab("submit")}
          className={`py-3.5 flex flex-col items-center text-xs font-semibold ${
            tab === "submit" ? "text-indigo-700" : "text-slate-500"
          }`}
        >
          <Mic className="w-5 h-5 mb-1" />
          File Complaint
        </button>
        <button
          onClick={() => setTab("status")}
          className={`py-3.5 flex flex-col items-center text-xs font-semibold ${
            tab === "status" ? "text-indigo-700" : "text-slate-500"
          }`}
        >
          <Search className="w-5 h-5 mb-1" />
          Check Status
        </button>
      </nav>
    </div>
  );
}
