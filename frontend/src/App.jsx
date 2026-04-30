import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  Send, Bot, ClipboardList, User, MessageSquare, 
  Smile, CheckCircle2, Users, BookOpen, ListChecks, 
  RefreshCcw, ShieldCheck, ChevronRight, Calendar, Clock
} from 'lucide-react';
import { updateFormField, autoFillForm, addChatMessage, setLoading, resetForm } from './redux/interactionSlice';

function App() {
  const dispatch = useDispatch();
  const form = useSelector((state) => state.interaction);
  const [userInput, setUserInput] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [form.chatHistory]);

  const handleChat = async () => {
    if (!userInput.trim()) return;
    const currentInput = userInput;
    dispatch(addChatMessage({ role: 'user', text: currentInput }));
    dispatch(setLoading(true));
    setUserInput('');

    try {
      const response = await fetch(`http://127.0.0.1:8000/chat?message=${encodeURIComponent(currentInput)}`, {
        method: 'POST',
        headers: { 'Accept': 'application/json' }
      });
      if (!response.ok) throw new Error('Backend offline');
      const data = await response.json();
      dispatch(addChatMessage({ role: 'ai', text: data.ai_response }));
      if (data.extracted_data) {
        dispatch(autoFillForm(data.extracted_data));
      }
    } catch (error) {
      dispatch(addChatMessage({ role: 'ai', text: 'Security/Connection Error: Backend is offline.' }));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleFinalSave = () => {
    if (!form.hcpName) {
      alert("⚠️ No HCP identified. Describe your meeting in the chat first.");
      return;
    }
    alert(`✅ SUCCESS!\n\nInteraction with ${form.hcpName} has been finalized and synced with AIVOA CRM.`);
  };

  const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="h-screen flex flex-col bg-[#f1f5f9] font-inter text-slate-900 overflow-hidden">
      <header className="h-20 bg-white border-b border-slate-200 px-10 flex items-center justify-between shrink-0 z-30 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-blue-600 p-2.5 rounded-2xl shadow-lg shadow-blue-200"><ClipboardList className="text-white" size={24} /></div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-slate-800 uppercase italic">Aivoa <span className="text-blue-600 not-italic">CRM</span></h1>
            <div className="flex items-center gap-2"><span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span><span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">AI-First HCP Module</span></div>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100"><ShieldCheck size={16} className="text-blue-500" /><span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Secure Native Fetch</span></div>
          <div className="flex items-center gap-2 text-sm font-black text-slate-600 bg-slate-100 px-4 py-2 rounded-lg uppercase tracking-tight"><Calendar size={14} className="text-slate-400" />{today}</div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        <div className="w-[60%] p-10 overflow-y-auto bg-[#f8fafc] custom-scrollbar">
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-black text-slate-800 tracking-tight">Interaction Log</h2>
              <button onClick={() => dispatch(resetForm())} className="flex items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-800 uppercase tracking-widest transition-all border-b-2 border-transparent hover:border-blue-600 pb-1"><RefreshCcw size={14} /> Reset Form</button>
            </div>

            <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-200/50 overflow-hidden mb-10">
              <div className="p-10 space-y-10">
                <div className="grid grid-cols-2 gap-10">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><User size={14} className="text-blue-500" /> HCP Name</label>
                    <input type="text" value={form.hcpName} readOnly className="w-full p-4 rounded-2xl bg-slate-50 border-2 border-transparent font-bold text-slate-700 outline-none" placeholder="AI identifying..." />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Interaction Type</label>
                    <div className="w-full p-4 rounded-2xl bg-slate-50 font-bold text-slate-700 border-2 border-transparent flex justify-between items-center shadow-inner">{form.interactionType} <ChevronRight size={16} className="text-slate-300" /></div>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><Users size={14} className="text-blue-500" /> Attendees</label>
                  <div className="w-full p-4 rounded-2xl bg-slate-50 font-medium text-slate-600 border-2 border-transparent text-sm shadow-inner">{form.attendees || "No other attendees mentioned."}</div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><MessageSquare size={14} className="text-blue-500" /> Topics Discussed</label>
                  <div className="w-full p-5 rounded-2xl bg-slate-50 font-medium text-slate-600 border-2 border-transparent text-sm min-h-[100px] leading-relaxed shadow-inner">{form.topics || "Waiting for AI..."}</div>
                </div>

                <div className="grid grid-cols-2 gap-10">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><BookOpen size={14} className="text-blue-500" /> Materials Shared</label>
                    <div className="w-full p-4 rounded-2xl bg-slate-50 font-bold text-blue-600 text-xs border-2 border-transparent italic shadow-inner">{form.materials || "None"}</div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><ListChecks size={14} className="text-blue-500" /> Follow-up Actions</label>
                    <div className="w-full p-4 rounded-2xl bg-slate-50 font-bold text-orange-600 text-xs border-2 border-transparent italic shadow-inner">{form.followUps || "None"}</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><Smile size={14} className="text-blue-500" /> HCP Sentiment</label>
                  <div className="flex gap-4">
                    {['Positive', 'Neutral', 'Negative'].map(s => (
                      <div key={s} className={`flex-1 py-4 rounded-2xl text-center text-[10px] font-black uppercase tracking-widest border-2 transition-all duration-500 ${form.sentiment === s ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-200 scale-105' : 'bg-white border-slate-100 text-slate-300'}`}>{s}</div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">AI Executive Summary</label>
                  <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl border border-blue-100 text-slate-700 text-sm font-medium italic leading-relaxed shadow-inner">"{form.summary || "Describe the interaction in the chat to generate a summary."}"</div>
                </div>
              </div>

              <div className="bg-slate-900 p-8 flex justify-end">
                <button onClick={handleFinalSave} className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-blue-500 transition-all shadow-2xl shadow-blue-900/20 flex items-center gap-3 active:scale-95"><CheckCircle2 size={20} /> Save to CRM Database</button>
              </div>
            </div>
          </div>
        </div>

        <div className="w-[40%] bg-white border-l border-slate-200 flex flex-col shadow-2xl z-20">
          <div className="p-8 border-b border-slate-100 flex items-center gap-4 bg-slate-50/30">
            <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center shadow-lg"><Bot size={28} className="text-blue-500" /></div>
            <div><h4 className="font-black text-slate-800 text-sm uppercase tracking-tight">AI Assistant</h4><p className="text-[10px] font-bold text-green-500 uppercase tracking-widest">Secure Channel Active</p></div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-[#fcfdfe] custom-scrollbar">
            {form.chatHistory.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-5 rounded-[2rem] text-sm font-medium leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'}`}>{msg.text}</div>
              </div>
            ))}
            {form.loading && <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest animate-pulse"><div className="w-2 h-2 bg-blue-500 rounded-full"></div>AI is analyzing...</div>}
            <div ref={chatEndRef} />
          </div>

          <div className="p-8 bg-white border-t border-slate-100">
            <div className="relative flex gap-4">
              <input type="text" className="flex-1 p-5 bg-slate-100 border-none rounded-[1.5rem] focus:ring-4 focus:ring-blue-500/10 outline-none text-sm font-bold transition-all placeholder:text-slate-400" placeholder="Describe the meeting..." value={userInput} onChange={(e) => setUserInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleChat()} />
              <button onClick={handleChat} disabled={form.loading} className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 disabled:bg-slate-200 active:scale-95"><Send size={24} /></button>
            </div>
            <p className="text-[9px] text-center text-slate-400 mt-4 font-bold uppercase tracking-[0.3em]">Powered by Llama 3.3 & LangGraph</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;