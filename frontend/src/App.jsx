import React, { useState, useEffect } from 'react';

const DEALS = [
  {
    id: 1,
    name: 'Sarah Jenkins',
    company: 'Acme Corp',
    industry: 'Enterprise SaaS',
    value: '$120k',
    stage: 'Negotiation',
    initialRisk: 'LOW',
    message1: "Following up on our call yesterday, Sarah. I've attached the security documentation you requested for the initial review.",
    time1: "9:45 AM",
    lastActionHour: "10:27 AM",
    last_reply: "Thanks for this. Just a heads up, my CTO has started looking into HubSpot as well for their integrated suite features. We might need to pause our internal evaluation to compare the two next week.",
    days_since_reply: 0
  },
  {
    id: 2,
    name: 'Marcus Thorne',
    company: 'Globex Inc',
    industry: 'Manufacturing',
    value: '$45k',
    stage: 'Discovery',
    initialRisk: 'LOW',
    message1: "Hi Marcus, are we still on for the discovery call at 2pm?",
    time1: "11:00 AM",
    lastActionHour: "1:15 PM",
    last_reply: "",
    days_since_reply: 2
  },
  {
    id: 3,
    name: 'Elena Rodriguez',
    company: 'Starlight Data',
    industry: 'Data Analytics',
    value: '$88k',
    stage: 'Proposal',
    initialRisk: 'MEDIUM',
    message1: "Elena, I sent the updated proposal reflecting the new seat counts.",
    time1: "Yesterday",
    lastActionHour: "Yesterday",
    last_reply: "",
    days_since_reply: 3
  },
  {
    id: 4,
    name: 'Jonathan Wu',
    company: 'Hyperion Lab',
    industry: 'Research',
    value: '$210k',
    stage: 'Closed Won',
    initialRisk: 'LOW',
    message1: "Thank you for the partnership Jonathan, looking forward to the rollout.",
    time1: "Last Week",
    lastActionHour: "Last Week",
    last_reply: "",
    days_since_reply: 8
  }
];

export default function App() {
  const [activeDealId, setActiveDealId] = useState(1);
  
  // Application Sequence State
  const [sequenceRunning, setSequenceRunning] = useState(false);
  const [showMessage2, setShowMessage2] = useState(false);
  const [isHighRisk, setIsHighRisk] = useState(false);
  const [logIndex, setLogIndex] = useState(0); 
  const [showDraft, setShowDraft] = useState(false);
  const [showEndingLogs, setShowEndingLogs] = useState(false);
  
  // AI integration state
  const [aiDraftMessage, setAiDraftMessage] = useState("");

  // Custom deal analysis state
  const [showAnalyzePanel, setShowAnalyzePanel] = useState(false);
  const [customForm, setCustomForm] = useState({
    name: '',
    company: '',
    industry: '',
    last_reply: '',
    days_since_reply: 0,
    stage: 'Discovery'
  });
  const [customResult, setCustomResult] = useState(null);
  const [customLoading, setCustomLoading] = useState(false);
  const [customLogIndex, setCustomLogIndex] = useState(0);
  const [customShowDraft, setCustomShowDraft] = useState(false);

  // Toast notification state
  const [toast, setToast] = useState(null);
  // Sent state for main dashboard
  const [mainSent, setMainSent] = useState(false);
  // Custom panel sent state
  const [customSent, setCustomSent] = useState(false);

  // Show toast helper
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Copy to clipboard
  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      showToast('Recovery message copied to clipboard!');
    }).catch(() => {
      showToast('Failed to copy', 'error');
    });
  };

  // Send to CRM (custom panel)
  const handleSendToCRM = () => {
    setCustomSent(true);
    showToast(`Recovery email queued for ${customForm.name} at ${customForm.company}`);
  };

  // Send Now (main dashboard)
  const handleSendNow = () => {
    setMainSent(true);
    showToast('Recovery email sent to Sarah Jenkins at Acme Corp');
  };

  // Auto-run trigger sequence strictly for Sarah Jenkins (id 1)
  useEffect(() => {
    let timers = [];
    let isCancelled = false;
    
    // Reset state on deal change
    setSequenceRunning(false);
    setShowMessage2(false);
    setIsHighRisk(false);
    setLogIndex(0);
    setShowDraft(false);
    setShowEndingLogs(false);
    setAiDraftMessage("");

    if (activeDealId === 1) {
      const deal = DEALS.find(d => d.id === 1);
      
      // Start fetching immediately in background
      let fetchPromise = fetch("http://localhost:8000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: deal.name,
          company: deal.company,
          industry: deal.industry,
          last_reply: deal.last_reply,
          days_since_reply: deal.days_since_reply,
          stage: deal.stage
        })
      })
      .then(res => res.json())
      .catch((e) => {
        console.error("Backend fetch error:", e);
        return {
          recovery_message: "Hi Sarah, understood on the pivot. While HubSpot is excellent for basic CRM functionality, several of your requirements — specifically the custom predictive modeling and the multi-tenant architecture support — are areas where our enterprise core consistently outperforms general suites. Would it be helpful to send over a direct comparison matrix designed for CTO-level reviews?"
        };
      });

      // 2 second initial delay
      timers.push(setTimeout(() => {
        if (isCancelled) return;
        setSequenceRunning(true);
        setShowMessage2(true);
        setIsHighRisk(true);
        
        const LOG_DELAY = 400;
        for (let i = 1; i <= 5; i++) {
          timers.push(setTimeout(async () => {
            if (isCancelled) return;
            setLogIndex(i);
            
            if (i === 5) {
              const responseData = await fetchPromise;
              if (isCancelled) return;
              
              setAiDraftMessage(responseData.recovery_message);
              setShowDraft(true);
              
              timers.push(setTimeout(() => {
                if (!isCancelled) setShowEndingLogs(true);
              }, 800));
            }
          }, LOG_DELAY * i));
        }
      }, 2000));
    }

    return () => {
      isCancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [activeDealId]);

  // Handle custom deal analysis with animated results
  const handleAnalyzeCustom = async () => {
    if (!customForm.name || !customForm.company) return;
    
    setCustomLoading(true);
    setCustomResult(null);
    setCustomLogIndex(0);
    setCustomShowDraft(false);
    setCustomSent(false);

    try {
      const res = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customForm)
      });
      const data = await res.json();
      setCustomResult(data);
      setCustomLoading(false);

      // Animate log entries one by one
      const logSteps = 4;
      for (let i = 1; i <= logSteps; i++) {
        setTimeout(() => {
          setCustomLogIndex(i);
          if (i === logSteps) {
            setTimeout(() => setCustomShowDraft(true), 400);
          }
        }, i * 500);
      }
    } catch (e) {
      console.error("Analysis error:", e);
      setCustomLoading(false);
      setCustomResult({
        risk: "ERROR",
        stage: "Unknown",
        competitor: null,
        recovery_message: "Could not reach the backend. Make sure the server is running on http://localhost:8000",
        confidence: 0
      });
      setCustomLogIndex(4);
      setTimeout(() => setCustomShowDraft(true), 400);
    }
  };

  const activeDeal = DEALS.find(d => d.id === activeDealId);

  // ---------- CUSTOM ANALYSIS VIEW ----------
  if (showAnalyzePanel) {
    return (
      <div className="h-screen w-screen flex flex-col font-sans overflow-hidden text-slate-800 bg-bgLight relative">
        {/* Toast Notification */}
        {toast && (
          <div className={`fixed top-4 right-4 z-50 animate-slide-up px-5 py-3 rounded-lg shadow-lg flex items-center gap-2 text-[13px] font-semibold ${
            toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
          }`}>
            {toast.type === 'error' ? '❌' : '✅'} {toast.message}
          </div>
        )}
        {/* TOP NAVBAR */}
        <header className="h-[56px] w-full bg-navy flex items-center justify-between px-6 shrink-0 z-10 shadow-sm relative">
          <div className="flex flex-col justify-center">
            <h1 className="text-white font-bold text-lg leading-tight tracking-wide">Reid</h1>
            <span className="text-blue-200/70 text-[10px] uppercase font-semibold tracking-wider -mt-0.5">Enterprise Sales</span>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => { setShowAnalyzePanel(false); setCustomResult(null); setCustomLogIndex(0); setCustomShowDraft(false); }}
              className="text-white/80 hover:text-white transition-colors text-sm font-medium bg-white/10 px-3 py-1.5 rounded hover:bg-white/20"
            >
              ← Back to Deals
            </button>
            <div className="h-8 w-8 rounded-full bg-blue-400 flex items-center justify-center text-navy font-bold text-xs ring-2 ring-white/20">
              KW
            </div>
          </div>
        </header>

        <main className="flex-1 flex overflow-hidden">
          {/* LEFT: Input Form */}
          <section className="w-[40%] bg-white border-r border-slate-200 flex flex-col">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-[18px] font-bold text-slate-900 flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
                Analyze a New Lead
              </h2>
              <p className="text-[13px] text-slate-500 mt-1">Enter deal details below and Reid will analyze the risk and draft a recovery strategy if needed.</p>
            </div>
            <div className="flex-1 overflow-y-auto custom-scroll p-6 space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Contact Name *</label>
                <input 
                  id="input-name"
                  type="text" value={customForm.name}
                  onChange={e => setCustomForm({...customForm, name: e.target.value})}
                  placeholder="e.g. Ghost Lead"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all bg-slate-50 hover:bg-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Company *</label>
                  <input 
                    id="input-company"
                    type="text" value={customForm.company}
                    onChange={e => setCustomForm({...customForm, company: e.target.value})}
                    placeholder="e.g. Silent Corp"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all bg-slate-50 hover:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Industry</label>
                  <input 
                    id="input-industry"
                    type="text" value={customForm.industry}
                    onChange={e => setCustomForm({...customForm, industry: e.target.value})}
                    placeholder="e.g. Healthcare"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all bg-slate-50 hover:bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Last Reply from Prospect</label>
                <textarea 
                  id="input-reply"
                  value={customForm.last_reply}
                  onChange={e => setCustomForm({...customForm, last_reply: e.target.value})}
                  placeholder="e.g. We're seriously considering Salesforce for this quarter..."
                  rows={4}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all bg-slate-50 hover:bg-white resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Days Since Reply</label>
                  <input 
                    id="input-days"
                    type="number" value={customForm.days_since_reply}
                    onChange={e => setCustomForm({...customForm, days_since_reply: parseInt(e.target.value) || 0})}
                    min="0"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all bg-slate-50 hover:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Current Stage</label>
                  <select 
                    id="input-stage"
                    value={customForm.stage}
                    onChange={e => setCustomForm({...customForm, stage: e.target.value})}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all bg-slate-50 hover:bg-white"
                  >
                    <option>Discovery</option>
                    <option>Qualification</option>
                    <option>Proposal</option>
                    <option>Negotiation</option>
                    <option>Closed Won</option>
                    <option>Closed Lost</option>
                  </select>
                </div>
              </div>
              <button 
                id="btn-analyze"
                onClick={handleAnalyzeCustom}
                disabled={customLoading || !customForm.name || !customForm.company}
                className="w-full mt-2 py-3 bg-navy text-white font-semibold text-[14px] rounded-lg hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
              >
                {customLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
                    Reid is analyzing...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    Run Reid Analysis
                  </>
                )}
              </button>

              {/* Quick Test Buttons */}
              <div className="pt-3 border-t border-slate-100">
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Quick Test Scenarios</p>
                <div className="space-y-2">
                  <button
                    id="btn-test-competitor"
                    onClick={() => setCustomForm({
                      name: 'Ghost Lead', company: 'Silent Corp', industry: 'Healthcare',
                      last_reply: 'We are seriously considering Salesforce for this quarter',
                      days_since_reply: 3, stage: 'Negotiation'
                    })}
                    className="w-full text-left px-3 py-2 bg-red-50 border border-red-100 rounded-lg text-[12px] text-red-700 hover:bg-red-100 transition-colors font-medium"
                  >
                    🔴 Competitor Mentioned (Salesforce)
                  </button>
                  <button
                    id="btn-test-stale"
                    onClick={() => setCustomForm({
                      name: 'Ghost Lead', company: 'Silent Corp', industry: 'Healthcare',
                      last_reply: 'Let me think about it',
                      days_since_reply: 10, stage: 'Discovery'
                    })}
                    className="w-full text-left px-3 py-2 bg-amber-50 border border-amber-100 rounded-lg text-[12px] text-amber-700 hover:bg-amber-100 transition-colors font-medium"
                  >
                    🟡 Stale Lead (10 days, no competitor)
                  </button>
                  <button
                    id="btn-test-healthy"
                    onClick={() => setCustomForm({
                      name: 'Happy Customer', company: 'GoodCo', industry: 'Retail',
                      last_reply: 'Looks great, sending to legal now',
                      days_since_reply: 1, stage: 'Proposal'
                    })}
                    className="w-full text-left px-3 py-2 bg-green-50 border border-green-100 rounded-lg text-[12px] text-green-700 hover:bg-green-100 transition-colors font-medium"
                  >
                    🟢 Healthy Deal (low risk)
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT: Results Panel */}
          <section className="w-[60%] bg-logBg flex flex-col text-slate-300 relative">
            <div className="px-5 py-4 border-b border-slate-800 flex justify-between items-center bg-black/20">
              <h2 className="text-[11px] font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2">
                <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path></svg>
                Reid — Analysis Results
              </h2>
              {customResult && (
                <div className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wide flex items-center gap-1.5 ${
                  customResult.risk === 'HIGH' 
                    ? 'bg-red-500/20 border border-red-500/50 text-red-400' 
                    : 'bg-green-500/20 border border-green-500/50 text-green-400'
                }`}>
                  <span className={`w-1.5 h-1.5 inline-block rounded-full ${customResult.risk === 'HIGH' ? 'bg-red-400' : 'bg-green-400'} animate-pulse`}></span>
                  {customResult.risk} Risk
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto custom-scroll p-5 font-mono text-[13px] leading-snug space-y-3">
              {!customResult && !customLoading && (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <svg className="w-16 h-16 text-slate-700 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
                  <p className="text-slate-500 text-[14px] font-sans font-medium">Fill in the lead details & click</p>
                  <p className="text-blue-400 text-[14px] font-sans font-semibold mt-1">"Run Reid Analysis"</p>
                  <p className="text-slate-600 text-[12px] font-sans mt-3 max-w-xs">Reid will detect competitors, assess risk, and auto-draft a recovery email if the deal is at risk.</p>
                </div>
              )}

              {customLoading && (
                <div className="flex items-center gap-3 animate-fade-in">
                  <svg className="animate-spin h-4 w-4 text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
                  <span className="text-blue-400">Analyzing deal with Gemini AI...</span>
                </div>
              )}

              {customResult && customLogIndex >= 1 && (
                <div className="flex items-start gap-3 animate-fade-in opacity-0" style={{animationFillMode: 'forwards'}}>
                  <span className="text-[#6B7280] text-[12px] whitespace-nowrap pt-[2px]">STEP 1</span>
                  <span className="text-slate-100">
                    Scanning reply for competitor keywords...{' '}
                    {customResult.competitor 
                      ? <><strong className="text-[#f97316] font-normal">Found: {customResult.competitor}</strong></>
                      : <strong className="text-slate-400 font-normal">None detected</strong>
                    }
                  </span>
                </div>
              )}

              {customResult && customLogIndex >= 2 && (
                <div className="flex items-start gap-3 animate-fade-in opacity-0" style={{animationFillMode: 'forwards'}}>
                  <span className="text-[#6B7280] text-[12px] whitespace-nowrap pt-[2px]">STEP 2</span>
                  <span className="text-slate-100">
                    Risk assessment → <strong className={`font-normal ${customResult.risk === 'HIGH' ? 'text-[#ef4444]' : 'text-[#22c55e]'}`}>{customResult.risk}</strong>
                    {customResult.risk === 'HIGH' && customResult.competitor && <span className="text-slate-500 ml-2">(competitor mentioned)</span>}
                    {customResult.risk === 'HIGH' && !customResult.competitor && <span className="text-slate-500 ml-2">(stale lead: {customForm.days_since_reply} days)</span>}
                  </span>
                </div>
              )}

              {customResult && customLogIndex >= 3 && (
                <div className="flex items-start gap-3 animate-fade-in opacity-0" style={{animationFillMode: 'forwards'}}>
                  <span className="text-[#6B7280] text-[12px] whitespace-nowrap pt-[2px]">STEP 3</span>
                  <span className="text-slate-100">
                    Deal stage → <strong className={`font-normal ${customResult.stage === 'At Risk' ? 'text-[#f59e0b]' : 'text-[#22c55e]'}`}>{customResult.stage}</strong>
                  </span>
                </div>
              )}

              {customResult && customLogIndex >= 4 && (
                <div className="flex items-start gap-3 animate-fade-in opacity-0" style={{animationFillMode: 'forwards'}}>
                  <span className="text-[#6B7280] text-[12px] whitespace-nowrap pt-[2px]">STEP 4</span>
                  <span className="text-slate-100">
                    Confidence score: <strong className="text-[#0ea5e9] font-normal">{(customResult.confidence * 100).toFixed(0)}%</strong>
                  </span>
                </div>
              )}

              {/* Recovery Draft */}
              {customResult && customShowDraft && customResult.recovery_message && (
                <div className="mt-6 animate-slide-up border border-blue-900/50 rounded-xl bg-[#151922] overflow-hidden">
                  <div className="bg-blue-900/30 border-b border-blue-900/50 px-4 py-2.5 flex items-center gap-2">
                    <span className="text-blue-400 text-lg leading-none">✨</span>
                    <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider">AI Recovery Message</span>
                  </div>
                  <div className="p-4">
                    <p className="text-[13px] text-slate-300 italic leading-relaxed font-medium bg-black/30 p-4 rounded-md border border-slate-800 whitespace-pre-wrap">
                      "{customResult.recovery_message}"
                    </p>
                  </div>
                  <div className="px-4 py-3 bg-black/30 border-t border-slate-800 flex justify-end gap-3">
                    <button
                      onClick={() => handleCopy(customResult.recovery_message)}
                      className="px-4 py-1.5 text-[13px] font-semibold text-slate-400 bg-transparent border border-slate-700 rounded hover:bg-slate-800 transition-colors cursor-pointer"
                    >📋 Copy</button>
                    {customSent ? (
                      <button disabled className="px-4 py-1.5 text-[13px] font-semibold text-white bg-green-600 border border-green-600 rounded shadow-sm flex items-center gap-1.5 cursor-default">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                        <span>Sent!</span>
                      </button>
                    ) : (
                      <button
                        onClick={handleSendToCRM}
                        className="px-4 py-1.5 text-[13px] font-semibold text-white bg-blue-600 border border-blue-600 rounded hover:bg-blue-700 shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Send to CRM</span>
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* No recovery needed */}
              {customResult && customShowDraft && !customResult.recovery_message && (
                <div className="mt-6 animate-slide-up border border-green-900/50 rounded-xl bg-[#151922] overflow-hidden">
                  <div className="bg-green-900/20 border-b border-green-900/50 px-4 py-3 flex items-center gap-2">
                    <span className="text-green-400 text-lg leading-none">✅</span>
                    <span className="text-[12px] font-semibold text-green-300">Deal looks healthy — no recovery action needed</span>
                  </div>
                  <div className="p-4 text-[13px] text-slate-400">
                    This lead shows no signs of competitive threat or disengagement. Continue with the current sales strategy.
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Stats Bar */}
            <div className="bg-black/60 py-2.5 px-5 flex justify-between items-center border-t border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 pulse-dot shadow-[0_0_5px_#22c55e]"></span>
                <span className="text-[10px] font-bold text-slate-300 tracking-wider">REID ANALYSIS ENGINE</span>
              </div>
              <span className="text-[9px] text-slate-600 font-mono tracking-wider">Gemini 2.0 Flash</span>
            </div>
          </section>
        </main>
      </div>
    );
  }

  // ---------- MAIN DASHBOARD VIEW ----------
  return (
    <div className="h-screen w-screen flex flex-col font-sans overflow-hidden text-slate-800 bg-bgLight relative">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 animate-slide-up px-5 py-3 rounded-lg shadow-lg flex items-center gap-2 text-[13px] font-semibold ${
          toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
        }`}>
          {toast.type === 'error' ? '❌' : '✅'} {toast.message}
        </div>
      )}
      {/* TOP NAVBAR */}
      <header className="h-[56px] w-full bg-navy flex items-center justify-between px-6 shrink-0 z-10 shadow-sm relative">
        <div className="flex flex-col justify-center">
          <h1 className="text-white font-bold text-lg leading-tight tracking-wide">Reid</h1>
          <span className="text-blue-200/70 text-[10px] uppercase font-semibold tracking-wider -mt-0.5">Enterprise Sales</span>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            id="btn-open-analyze"
            onClick={() => setShowAnalyzePanel(true)}
            className="text-white font-medium text-[12px] bg-blue-500 hover:bg-blue-600 px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            Analyze New Lead
          </button>
          <button className="text-white/80 hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </button>
          <div className="h-8 w-8 rounded-full bg-blue-400 flex items-center justify-center text-navy font-bold text-xs ring-2 ring-white/20">
            KW
          </div>
        </div>
      </header>

      {/* THREE COLUMN LAYOUT */}
      <main className="flex-1 flex overflow-hidden">
        
        {/* LEFT COLUMN: Deal List - 22% */}
        <section className="w-[22%] bg-bgLight border-r border-slate-200 flex flex-col pt-4">
          <div className="px-5 mb-3">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">My Active Deals</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scroll px-3 space-y-1.5 pb-4">
            {DEALS.map((deal) => {
              const isActive = activeDealId === deal.id;
              const displayRisk = (deal.id === 1 && isHighRisk) ? 'HIGH' : deal.initialRisk;
              
              let currentRiskClasses = "bg-green-100 text-green-700 ring-1 ring-green-200";
              if (displayRisk === 'HIGH') currentRiskClasses = "bg-red-100 text-red-700 ring-1 ring-red-200";
              if (displayRisk === 'MEDIUM') currentRiskClasses = "bg-amber-100 text-amber-700 ring-1 ring-amber-200";

              return (
                <div 
                  key={deal.id}
                  onClick={() => setActiveDealId(deal.id)}
                  className={`p-3 rounded-md cursor-pointer transition-all duration-300 ${isActive ? "bg-bgActive border-l-4 border-navy shadow-sm" : "hover:bg-white border-l-4 border-transparent opacity-90"}`}
                >
                  <div className="flex justify-between items-start mb-1.5">
                    <span className="font-semibold text-[14px] text-slate-900 leading-tight">{deal.name}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-colors transition-colors-badge shadow-sm ${currentRiskClasses}`}>
                      {displayRisk} RISK
                    </span>
                  </div>
                  <div className="text-[13px] text-slate-500 mb-2 truncate">{deal.company} • {deal.value}</div>
                  <div className="inline-block bg-slate-200/70 text-slate-600 text-[11px] px-2 py-0.5 rounded font-medium">
                    {deal.stage}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* CENTER COLUMN: Deal Detail + Conversation - 45% */}
        <section className="w-[45%] bg-white border-r border-slate-200 flex flex-col relative z-0">
          
          {/* Deal Header */}
          <div className="p-6 border-b border-slate-100 bg-white">
            <div className="flex justify-between items-start mb-1">
              <div className="flex items-center gap-3">
                <h2 className="text-[20px] font-bold text-slate-900">{activeDeal.name}</h2>
                <div className={`flex gap-1.5 transition-opacity duration-500 ${(activeDealId === 1 && isHighRisk) ? 'opacity-100' : 'opacity-0'}`}>
                  <span className="bg-red-50 text-red-600 border border-red-200 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide">At Risk</span>
                  <span className="bg-amber-50 text-amber-600 border border-amber-200 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide">Competitor mentioned</span>
                </div>
              </div>
            </div>
            <div className="text-[14px] text-slate-600 mb-4 font-medium">
              {activeDeal.company} <span className="mx-1.5 text-slate-300">•</span> {activeDeal.industry}
            </div>
            <div className="text-[12px] text-slate-400 flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <span>Last action by Reid: Strategic Draft ({activeDeal.lastActionHour})</span>
            </div>
          </div>

          {/* Chat / Conversation Area */}
          <div className="flex-1 overflow-y-auto custom-scroll p-6 bg-slate-50 relative pb-40">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest text-center mb-8 border-b border-slate-200 pb-2">Conversation History</div>
            
            <div className="space-y-6 flex flex-col">
              
              <div className="self-end max-w-[85%]">
                <div className="bg-navy text-white p-4 rounded-2xl rounded-tr-sm shadow-sm text-[14px] leading-relaxed">
                  {activeDeal.message1}
                </div>
                <div className="text-[11px] text-slate-400 mt-1.5 text-right font-medium">Sent by You • {activeDeal.time1}</div>
              </div>

              {activeDealId === 1 && showMessage2 && (
                <div className="self-start max-w-[85%] animate-slide-up">
                  <div className="bg-white border border-slate-200 text-slate-800 p-4 rounded-2xl rounded-tl-sm shadow-sm text-[14px] leading-relaxed transition-all">
                    Thanks for this. Just a heads up, my CTO has started looking into <strong className="text-[#C00000] font-semibold bg-red-50 px-1 rounded">HubSpot</strong> as well for their integrated suite features. We might need to pause our internal evaluation to compare the two next week.
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1.5 text-left font-medium">Sarah Jenkins • 10:24 AM</div>
                </div>
              )}
              {activeDealId === 1 && mainSent && (
                <div className="self-end max-w-[85%] animate-slide-up">
                  <div className="bg-navy text-white p-4 rounded-2xl rounded-tr-sm shadow-sm text-[14px] leading-relaxed whitespace-pre-wrap">
                    {aiDraftMessage}
                  </div>
                  <div className="text-[11px] text-green-600 mt-1.5 text-right font-semibold flex justify-end items-center gap-1">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                    Sent automatically by Reid • Just now
                  </div>
                </div>
              )}
            </div>

            {/* Recovery Draft Modal */}
            {activeDealId === 1 && showDraft && !mainSent && (
              <div className="absolute bottom-6 left-6 right-6 animate-slide-up shadow-[0_4px_20px_rgba(27,58,107,0.12)] border border-blue-100 rounded-xl bg-bgActive overflow-hidden flex flex-col z-10">
                <div className="bg-blue-50 border-b border-blue-100 px-4 py-2 flex items-center gap-2">
                  <span className="text-blue-600 text-lg leading-none">✨</span>
                  <span className="text-[11px] font-bold text-navy uppercase tracking-wider">Reid Drafted This Recovery Response</span>
                </div>
                <div className="p-4 flex-1">
                  <p className="text-[13px] text-slate-700 italic leading-relaxed font-medium bg-white/50 p-3 rounded-md border border-white whitespace-pre-wrap">
                    "{aiDraftMessage}"
                  </p>
                </div>
                <div className="px-4 py-3 bg-white border-t border-slate-100 flex justify-end gap-3">
                  <button
                    onClick={() => handleCopy(aiDraftMessage)}
                    className="px-4 py-1.5 text-[13px] font-semibold text-slate-600 bg-white border border-slate-300 rounded hover:bg-slate-50 transition-colors cursor-pointer"
                  >📋 Copy Draft</button>
                  {mainSent ? (
                    <button disabled className="px-4 py-1.5 text-[13px] font-semibold text-white bg-green-600 border border-green-600 rounded shadow-sm flex items-center gap-1.5 cursor-default">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                      <span>Sent!</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleSendNow}
                      className="px-4 py-1.5 text-[13px] font-semibold text-white bg-navy border border-navy rounded hover:bg-slate-800 shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Send Now</span>
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: Agent Log - 33% */}
        <section className="w-[33%] bg-logBg flex flex-col text-slate-300 relative">
          
          {/* Log Header */}
          <div className="px-5 py-4 border-b border-slate-800 flex justify-between items-center bg-black/20">
            <h2 className="text-[11px] font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2">
              <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path></svg>
              Reid — Activity Log
            </h2>
            <div className="bg-green-500/20 border border-green-500/50 text-green-400 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide flex items-center gap-1.5 shadow-[0_0_8px_rgba(34,197,94,0.3)]">
              <span className="w-1.5 h-1.5 space-y-0 inline-block bg-green-400 rounded-full animate-pulse"></span>
              Real-time
            </div>
          </div>

          {/* Log Stream */}
          <div className="flex-1 overflow-y-auto custom-scroll p-5 font-mono text-[13px] leading-snug space-y-3">
            
            {activeDealId !== 1 && (
              <div className="text-slate-500 italic text-xs mt-4">No recent real-time agent activity to display for this deal.</div>
            )}

            {activeDealId === 1 && logIndex >= 1 && (
              <div className="flex items-start gap-3 animate-fade-in opacity-0" style={{animationFillMode: 'forwards'}}>
                <span className="text-[#6B7280] text-[12px] whitespace-nowrap pt-[2px]">10:24 AM</span>
                <span className="text-slate-100">Detected keyword: <strong className="text-[#f97316] font-normal">HubSpot</strong></span>
              </div>
            )}

            {activeDealId === 1 && logIndex >= 2 && (
              <div className="flex items-start gap-3 animate-fade-in opacity-0" style={{animationFillMode: 'forwards'}}>
                <span className="text-[#6B7280] text-[12px] whitespace-nowrap pt-[2px]">10:25 AM</span>
                <span className="text-slate-100">Risk score updated → <strong className="text-[#ef4444] font-normal">HIGH</strong></span>
              </div>
            )}

            {activeDealId === 1 && logIndex >= 3 && (
              <div className="flex items-start gap-3 animate-fade-in opacity-0" style={{animationFillMode: 'forwards'}}>
                <span className="text-[#6B7280] text-[12px] whitespace-nowrap pt-[2px]">10:25 AM</span>
                <span className="text-slate-100">Deal stage moved → <strong className="text-[#f59e0b] font-normal">At Risk</strong></span>
              </div>
            )}

            {activeDealId === 1 && logIndex >= 4 && (
              <div className="flex items-start gap-3 animate-fade-in opacity-0" style={{animationFillMode: 'forwards'}}>
                <span className="text-[#6B7280] text-[12px] whitespace-nowrap pt-[2px]">10:26 AM</span>
                <span className="text-slate-100">Recovery strategy: <strong className="text-[#22c55e] font-normal">Competitive positioning</strong></span>
              </div>
            )}

            {activeDealId === 1 && logIndex >= 5 && (
              <div className="flex items-start gap-3 animate-fade-in opacity-0" style={{animationFillMode: 'forwards'}}>
                <span className="text-[#6B7280] text-[12px] whitespace-nowrap pt-[2px]">10:27 AM</span>
                <span className="text-[#14b8a6] font-normal">{showDraft ? "Recovery message drafted and ready." : <span className="text-[#0ea5e9]">Generating AI recovery message...</span>}</span>
              </div>
            )}
            
            {activeDealId === 1 && showEndingLogs && (
              <div className="pt-4 space-y-2 opacity-0 transition-opacity duration-1000 ease-in" style={{opacity: 1}}>
                <div className="flex items-start gap-3">
                  <span className="text-[#6B7280] text-[12px] opacity-0 pointer-events-none">00:00 AM</span>
                  <span className="text-[#6B7280] italic text-[12px]">Scanning historical data for Acme Corp competitors...</span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-[#6B7280] text-[12px] opacity-0 pointer-events-none">00:00 AM</span>
                  <span className="text-[#6B7280] italic text-[12px]">Analyzing CTO's previous engagement patterns...</span>
                </div>
              </div>
            )}
          </div>
          
          <div className="bg-black/40 border-t border-slate-800 p-5 mt-auto">
            <h3 className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-3">Account Health Insights</h3>
            {activeDealId === 1 ? (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-[12px] mb-1.5">
                    <span className="text-slate-300">Engagement Score</span>
                    <span className="text-green-400 font-mono">82%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-green-500 h-full rounded-full transition-all duration-1000 w-[82%]"></div>
                  </div>
                </div>
                <div className="flex justify-between text-[12px]">
                  <span className="text-slate-300">Response Latency</span>
                  <span className="text-[#f59e0b] font-mono">4.2h</span>
                </div>
              </div>
            ) : (
                <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-[12px] mb-1.5">
                    <span className="text-slate-300">Engagement Score</span>
                    <span className="text-green-400 font-mono">45%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-green-500 h-full rounded-full transition-all duration-1000 w-[45%]"></div>
                  </div>
                </div>
                <div className="flex justify-between text-[12px]">
                  <span className="text-slate-300">Response Latency</span>
                  <span className="text-slate-300 font-mono">1.1h</span>
                </div>
              </div>
            )}
          </div>

          <div className="bg-black/60 py-2.5 px-5 flex justify-between items-center border-t border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 pulse-dot shadow-[0_0_5px_#22c55e]"></span>
              <span className="text-[10px] font-bold text-slate-300 tracking-wider">REID IS WATCHING</span>
            </div>
            <span className="text-[9px] text-slate-600 font-mono tracking-wider">v4.2.0-STABLE</span>
          </div>
          
        </section>
      </main>
    </div>
  );
}
