"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/Toast";
import { ListingCardPremium } from "@/components/listings/ListingCardPremium";

interface Message {
  sender: "user" | "assistant";
  body: string;
  listings?: any[];
  roommates?: any[];
  checklist?: any;
  createdAt: string;
}

interface ChatSession {
  _id: string;
  title: string;
  updatedAt: string;
}

export default function AIAssistantPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const toast = useToast();

  const [sessionId, setSessionId] = useState<string>("");
  const [chatSessionId, setChatSessionId] = useState<string>("");
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Speech Recognition States
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Checklist interactive state
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggested questions onboarding
  const suggestedQuestions = [
    { text: "Find a PG in Noida under 8k with food included", icon: "🏠" },
    { text: "Find active roommate matches in Pune", icon: "👥" },
    { text: "Moving from Delhi to Bangalore: rent estimate & checklist", icon: "✈️" },
    { text: "Compare pricing plans and quota contact unlocks", icon: "🎟️" },
  ];

  // Initialize guest session ID or load user session list
  useEffect(() => {
    if (typeof window !== "undefined") {
      let gId = localStorage.getItem("roomzy_assistant_guest_session");
      if (!gId) {
        gId = `guest_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        localStorage.setItem("roomzy_assistant_guest_session", gId);
      }
      setSessionId(gId);
    }
  }, []);

  // Fetch session history once sessionId or auth user is loaded
  const fetchSessions = useCallback(async () => {
    if (authLoading) return;
    try {
      const queryParam = sessionId ? `?sessionId=${sessionId}` : "";
      const res = await api<{ success: boolean; sessions: ChatSession[] }>(`/ai/assistant/sessions${queryParam}`);
      if (res.success) {
        setSessions(res.sessions);
      }
    } catch (err) {
      console.error("Failed to load chat history:", err);
    }
  }, [sessionId, authLoading]);

  useEffect(() => {
    if (sessionId) {
      fetchSessions();
    }
  }, [sessionId, fetchSessions, user]);

  // Handle auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isProcessing]);

  // Load Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = "en-IN"; // Optimised for Indian accents & English/Hindi phrases

        rec.onstart = () => {
          setIsListening(true);
        };

        rec.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputText((prev) => prev + (prev ? " " : "") + transcript);
        };

        rec.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error);
          setIsListening(false);
        };

        rec.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = rec;
      }
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast.error("Speech recognition is not supported in this browser. Please try Chrome or Safari.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  // Toggle checklist checkboxes
  const toggleCheckItem = (itemKey: string) => {
    setCheckedItems(prev => ({ ...prev, [itemKey]: !prev[itemKey] }));
  };

  // Load detailed messages of a past session
  const selectSession = async (id: string) => {
    try {
      const queryParam = sessionId ? `?sessionId=${sessionId}` : "";
      const res = await api<{ success: boolean; session: any }>(`/ai/assistant/sessions/${id}${queryParam}`);
      if (res.success && res.session) {
        setChatSessionId(res.session._id);
        setMessages(res.session.messages);
      }
    } catch (err) {
      console.error("Failed to load session details:", err);
      toast.error("Could not load selected chat session.");
    }
  };

  // Delete a session
  const deleteChatSession = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this conversation?")) return;

    try {
      const queryParam = sessionId ? `?sessionId=${sessionId}` : "";
      const res = await api<{ success: boolean }>(`/ai/assistant/sessions/${id}${queryParam}`, {
        method: "DELETE"
      });
      if (res.success) {
        toast.success("Conversation deleted.");
        fetchSessions();
        if (chatSessionId === id) {
          startNewChat();
        }
      }
    } catch (err) {
      console.error("Failed to delete chat session:", err);
      toast.error("Could not delete conversation.");
    }
  };

  // Reset page state to fresh conversation
  const startNewChat = () => {
    setChatSessionId("");
    setMessages([]);
    setInputText("");
    setCheckedItems({});
  };

  // Send message to AI assistant
  const handleSendMessage = async (textToSend?: string) => {
    const queryText = textToSend || inputText;
    if (!queryText.trim() || isProcessing) return;

    const userMsg: Message = {
      sender: "user",
      body: queryText,
      createdAt: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsProcessing(true);

    try {
      const res = await api<{
        success: boolean;
        chatSessionId: string;
        reply: string;
        listings?: any[];
        roommates?: any[];
        checklist?: any;
      }>("/ai/assistant", {
        method: "POST",
        body: JSON.stringify({
          message: queryText,
          sessionId,
          chatSessionId: chatSessionId || undefined
        })
      });

      if (res.success) {
        setChatSessionId(res.chatSessionId);
        
        const assistantMsg: Message = {
          sender: "assistant",
          body: res.reply,
          listings: res.listings,
          roommates: res.roommates,
          checklist: res.checklist,
          createdAt: new Date().toISOString()
        };

        setMessages((prev) => [...prev, assistantMsg]);
        fetchSessions();
      }
    } catch (err: any) {
      console.error("Assistant reply failed:", err);
      toast.error(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Inline style parser for raw Markdown bold and lists
  const formatMessageText = (text: string) => {
    if (!text) return null;
    const lines = text.split("\n");
    return (
      <div className="space-y-2.5">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          if (trimmed.startsWith("### ")) {
            return (
              <h4 key={idx} className="text-sm font-bold text-slate-800 mt-4 mb-1.5 leading-snug">
                {parseInlineStyles(trimmed.slice(4))}
              </h4>
            );
          }
          if (trimmed.startsWith("## ")) {
            return (
              <h3 key={idx} className="text-base font-bold text-slate-900 mt-5 mb-2 leading-tight">
                {parseInlineStyles(trimmed.slice(3))}
              </h3>
            );
          }
          if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
            return (
              <ul key={idx} className="list-disc pl-5 space-y-1 my-1">
                <li className="text-xs text-slate-600 font-light leading-relaxed">
                  {parseInlineStyles(trimmed.slice(2))}
                </li>
              </ul>
            );
          }
          const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
          if (numMatch) {
            return (
              <ol key={idx} className="list-decimal pl-5 space-y-1 my-1">
                <li className="text-xs text-slate-600 font-light leading-relaxed">
                  {parseInlineStyles(numMatch[2])}
                </li>
              </ol>
            );
          }
          if (trimmed === "") return <div key={idx} className="h-1.5" />;
          return (
            <p key={idx} className="text-xs text-slate-600 font-light leading-relaxed">
              {parseInlineStyles(trimmed)}
            </p>
          );
        })}
      </div>
    );
  };

  const parseInlineStyles = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-bold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <main className="min-h-screen pt-20 bg-gradient-to-b from-[#F8FAFC] to-[#FFFFFF] relative overflow-hidden flex">
      {/* Background radial gold/blue ambient circles */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 w-[600px] h-[600px] bg-[#0056D6]/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 w-[550px] h-[550px] bg-[#003A8C]/5 rounded-full blur-[130px] pointer-events-none" />

      {/* Main Container */}
      <div className="editorial-container w-full h-[calc(100vh-80px)] flex gap-6 py-6 overflow-hidden">
        
        {/* Left Chat Sidebar (Conversation History) */}
        <AnimatePresence initial={false}>
          {isSidebarOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="hidden lg:flex flex-col bg-white/70 border border-slate-200/60 rounded-[2rem] shadow-luxe overflow-hidden shrink-0"
            >
              {/* Sidebar Header */}
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="font-display font-bold text-slate-800 text-lg">Consultations</h2>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] text-emerald-600 font-semibold tracking-wider uppercase">Grounding Live</span>
                  </div>
                </div>
                <button
                  onClick={startNewChat}
                  className="w-10 h-10 rounded-full bg-[#0056D6]/5 border border-[#0056D6]/10 flex items-center justify-center text-[#0056D6] hover:bg-[#0056D6] hover:text-white transition-all shadow-sm"
                  title="New Consultation"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>

              {/* Chat Session List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin">
                {sessions.length === 0 ? (
                  <div className="h-48 flex flex-col items-center justify-center text-center p-4">
                    <span className="text-2xl mb-2 opacity-60">💬</span>
                    <p className="text-xs text-slate-400 font-light leading-relaxed">
                      No prior conversations.<br />Start one now!
                    </p>
                  </div>
                ) : (
                  sessions.map((sess) => {
                    const isActive = sess._id === chatSessionId;
                    return (
                      <div
                        key={sess._id}
                        onClick={() => selectSession(sess._id)}
                        className={`group relative p-4 rounded-2xl border text-left cursor-pointer transition-all duration-300 ${
                          isActive
                            ? "bg-[#003A8C]/5 border-[#0056D6]/35 shadow-sm"
                            : "bg-white/40 border-slate-200/50 hover:bg-white/90 hover:border-slate-300"
                        }`}
                      >
                        <h3 className={`text-xs font-bold truncate pr-6 ${isActive ? "text-[#0056D6]" : "text-slate-700"}`}>
                          {sess.title}
                        </h3>
                        <p className="text-[9px] text-slate-400 font-light mt-1">
                          {new Date(sess.updatedAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </p>
                        
                        {/* Delete Session Button */}
                        <button
                          onClick={(e) => deleteChatSession(e, sess._id)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-red-500/10 border border-red-500/15 flex items-center justify-center text-red-500 lg:opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white"
                          title="Delete thread"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Right Main Chat Frame */}
        <div className="flex-1 bg-white/70 border border-slate-200/60 rounded-[2.25rem] shadow-luxe flex flex-col overflow-hidden relative">
          
          {/* Chat Pane Header */}
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white/30 backdrop-blur-md relative z-10">
            <div className="flex items-center gap-3">
              {/* Sidebar toggle button (collapsible layout) */}
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="hidden lg:flex w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200/75 items-center justify-center text-slate-600 transition-colors"
                title="Toggle Sidebar"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M4 6h16M4 12h10M4 18h16" />
                </svg>
              </button>

              <div className="relative w-11 h-11 rounded-full bg-gradient-to-tr from-[#003A8C] to-[#0B4ABF] flex items-center justify-center shadow-md">
                <span className="text-white text-xs font-bold font-display">RAI</span>
                {/* Glowing Active indicator */}
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
              </div>
              
              <div>
                <h1 className="font-display font-bold text-slate-800 text-base leading-none">Roomzy AI</h1>
                <p className="text-[10px] text-slate-400 font-light mt-1">
                  AI Housing Advisor · Empathic Co-Living Consultant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-block text-[9px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200 font-semibold uppercase tracking-wider">
                Gemini 2.0 Flash
              </span>
              <span className="text-[9px] bg-[#0056D6]/10 text-[#0056D6] px-2.5 py-1 rounded-lg border border-[#0056D6]/15 font-semibold uppercase tracking-wider">
                RAG Engine
              </span>
            </div>
          </div>

          {/* Chat Messages Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin bg-slate-50/15">
            {messages.length === 0 ? (
              /* Empty state (Zero onboarding prompts) */
              <div className="h-full flex flex-col justify-center items-center max-w-2xl mx-auto text-center px-4 py-8">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="w-16 h-16 rounded-3xl bg-[#0056D6]/5 flex items-center justify-center text-[#0056D6] mb-6 shadow-sm border border-[#0056D6]/10"
                >
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                    <path d="M9.813 15.904L9 21l8.904-4.813M15 10a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </motion.div>
                
                <h2 className="font-display font-bold text-slate-800 text-2xl tracking-tight leading-snug mb-3">
                  Welcome to <span className="text-gradient-gold font-bold">Roomzy AI Advisor</span>
                </h2>
                
                <p className="text-xs text-slate-400 font-light leading-relaxed max-w-md mb-8">
                  Get empathetic, expert housing recommendations. Ask me to find verified rentals matching your budget, locate ideal flatmates, checklist your relocation, or explain seeker/owner packages.
                </p>

                {/* Suggested Questions Grid */}
                <div className="grid sm:grid-cols-2 gap-3.5 w-full">
                  {suggestedQuestions.map((q, i) => (
                    <motion.button
                      key={i}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1, duration: 0.5 }}
                      onClick={() => handleSendMessage(q.text)}
                      className="p-4 bg-white/80 border border-slate-200/60 rounded-2xl hover:border-[#0056D6] hover:bg-white text-left shadow-sm group hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 flex items-start gap-3"
                    >
                      <span className="text-lg shrink-0">{q.icon}</span>
                      <div>
                        <p className="text-xs font-semibold text-slate-700 leading-snug group-hover:text-[#0056D6] transition-colors">
                          {q.text}
                        </p>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            ) : (
              /* Message List */
              messages.map((m, idx) => {
                const isUser = m.sender === "user";
                return (
                  <div key={idx} className={`flex ${isUser ? "justify-end" : "justify-start"} items-start gap-3`}>
                    
                    {/* Bot avatar */}
                    {!isUser && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#003A8C] to-[#0B4ABF] flex items-center justify-center text-white text-[10px] font-bold shrink-0 shadow-sm mt-0.5">
                        RA
                      </div>
                    )}

                    {/* Message Card Container */}
                    <div className={`max-w-[85%] ${isUser ? "order-1" : "order-2"}`}>
                      {/* Text Bubble */}
                      <div
                        className={`p-5 rounded-[1.75rem] border shadow-card leading-relaxed ${
                          isUser
                            ? "bg-gradient-to-br from-[#0056D6] to-[#003A8C] border-[#003A8C]/20 text-white rounded-tr-none text-xs font-light"
                            : "bg-white border-slate-200/50 rounded-tl-none text-slate-800 text-xs"
                        }`}
                      >
                        {isUser ? m.body : formatMessageText(m.body)}
                      </div>

                      {/* RAG Property/Listing Recommendations */}
                      {m.listings && m.listings.length > 0 && (
                        <div className="mt-4">
                          <p className="text-[10px] uppercase font-bold tracking-widest text-[#0056D6] mb-3 ml-1 flex items-center gap-1.5">
                            <span>🏠</span> Grounded Property Matches
                          </p>
                          <div className="grid sm:grid-cols-2 gap-4">
                            {m.listings.map((listing, lIdx) => (
                              <ListingCardPremium key={lIdx} listing={listing} index={lIdx} />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* RAG Roommate Recommendations */}
                      {m.roommates && m.roommates.length > 0 && (
                        <div className="mt-4">
                          <p className="text-[10px] uppercase font-bold tracking-widest text-[#0056D6] mb-3 ml-1 flex items-center gap-1.5">
                            <span>👥</span> Verified Roommate Matches
                          </p>
                          <div className="space-y-3">
                            {m.roommates.map((roommate, rIdx) => {
                              const p = roommate.profile;
                              const score = p?.monthlyBudget ? 95 : 85;
                              return (
                                <motion.div
                                  key={rIdx}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: rIdx * 0.05 }}
                                  className="bg-white border border-slate-200/60 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm hover:border-[#0056D6]/35 transition-all duration-300"
                                >
                                  <div className="flex items-center gap-4">
                                    {/* Compatibility Score Circle */}
                                    <div className="relative w-12 h-12 rounded-full bg-[#0056D6]/5 flex items-center justify-center border border-[#0056D6]/15 shrink-0 shadow-sm">
                                      <div className="flex flex-col items-center justify-center">
                                        <span className="font-display font-bold text-xs text-[#0056D6] leading-none">
                                          {score}%
                                        </span>
                                        <span className="text-[6px] font-semibold text-slate-400 uppercase tracking-widest leading-none mt-0.5">
                                          Match
                                        </span>
                                      </div>
                                    </div>
                                    
                                    <div>
                                      <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                        {roommate.name}
                                        <span className="text-[8px] bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded-full border border-emerald-500/15 font-bold">
                                          Active
                                        </span>
                                      </h4>
                                      <p className="text-[10px] text-slate-400 mt-1 leading-normal font-light">
                                        Budget: ₹{p?.monthlyBudget?.toLocaleString("en-IN") || "—"}/mo · Prefers: {p?.preferredCity || "Any"}
                                      </p>
                                      {p?.bio && (
                                        <p className="text-[9px] text-slate-400 mt-1 font-light italic truncate max-w-sm">
                                          "{p.bio}"
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    {/* Lifestyle Pills */}
                                    <div className="hidden md:flex flex-col gap-1 items-end text-[8px] text-slate-400 font-semibold tracking-wide">
                                      <span className="bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                                        🧹 {p?.cleanliness ? p.cleanliness.toUpperCase() : "MEDIUM"} Clean
                                      </span>
                                      <span className="bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                                        🌙 {p?.sleepSchedule === "night_owl" ? "NIGHT OWL" : "EARLY SLEEPER"}
                                      </span>
                                    </div>
                                    <Link
                                      href={`/chat?userId=${roommate.userId}`}
                                      className="text-[10px] font-bold bg-[#0056D6] hover:bg-[#1D4ED8] text-white px-3.5 py-1.5 rounded-full shadow-sm flex items-center justify-center transition-all"
                                    >
                                      Chat
                                    </Link>
                                  </div>
                                </motion.div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* RAG Relocation Checklist */}
                      {m.checklist && (
                        <div className="mt-4 bg-white border border-slate-200/60 rounded-3xl p-5 shadow-sm max-w-xl">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                            <span className="text-[10px] uppercase font-bold tracking-widest text-[#0056D6] flex items-center gap-1.5">
                              <span>✈️</span> Relocation Guide: {m.checklist.city}
                            </span>
                            <span className="text-[9px] text-slate-400 font-medium">Checked {Object.values(checkedItems).filter(Boolean).length} / {m.checklist.documents.length + m.checklist.essentials.length}</span>
                          </div>

                          {/* Financials Estimate */}
                          {m.checklist.financials && (
                            <div className="bg-[#0056D6]/5 border border-[#0056D6]/10 rounded-2xl p-4 mb-4">
                              <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#0056D6] mb-2">Financial Estimates</h4>
                              <div className="grid grid-cols-2 gap-4 text-left">
                                <div>
                                  <span className="block text-[8px] uppercase tracking-wider text-slate-400 leading-none">Security Deposit</span>
                                  <p className="text-slate-800 font-display font-bold text-sm mt-0.5">
                                    ₹{m.checklist.financials.securityDepositEstimate?.toLocaleString("en-IN")}
                                  </p>
                                </div>
                                <div>
                                  <span className="block text-[8px] uppercase tracking-wider text-slate-400 leading-none">First Month Rent</span>
                                  <p className="text-slate-800 font-display font-bold text-sm mt-0.5">
                                    ₹{m.checklist.financials.firstMonthRentEstimate?.toLocaleString("en-IN")}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Checklist Items */}
                          <div className="space-y-4">
                            <div>
                              <h5 className="text-[9px] uppercase font-bold tracking-widest text-slate-400 mb-2">Required Documents</h5>
                              <div className="space-y-2">
                                {m.checklist.documents.map((item: string) => (
                                  <div
                                    key={item}
                                    className="flex items-start gap-2.5 cursor-pointer select-none"
                                    onClick={() => toggleCheckItem(item)}
                                  >
                                    <div className={`w-4.5 h-4.5 rounded border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                                      checkedItems[item] ? "bg-emerald-500 border-emerald-600 text-white" : "border-slate-300 bg-white"
                                    }`}>
                                      {checkedItems[item] && <span className="text-[10px] font-bold">✓</span>}
                                    </div>
                                    <span className={`text-[11px] leading-relaxed ${
                                      checkedItems[item] ? "line-through text-slate-400 font-light" : "text-slate-600 font-normal"
                                    }`}>
                                      {item}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div>
                              <h5 className="text-[9px] uppercase font-bold tracking-widest text-slate-400 mb-2">Locality Essentials</h5>
                              <div className="space-y-2">
                                {m.checklist.essentials.map((item: string) => (
                                  <div
                                    key={item}
                                    className="flex items-start gap-2.5 cursor-pointer select-none"
                                    onClick={() => toggleCheckItem(item)}
                                  >
                                    <div className={`w-4.5 h-4.5 rounded border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                                      checkedItems[item] ? "bg-emerald-500 border-emerald-600 text-white" : "border-slate-300 bg-white"
                                    }`}>
                                      {checkedItems[item] && <span className="text-[10px] font-bold">✓</span>}
                                    </div>
                                    <span className={`text-[11px] leading-relaxed ${
                                      checkedItems[item] ? "line-through text-slate-400 font-light" : "text-slate-600 font-normal"
                                    }`}>
                                      {item}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Transport advice */}
                            {m.checklist.transport && (
                              <div className="border-t border-slate-100 pt-3">
                                <h5 className="text-[9px] uppercase font-bold tracking-widest text-slate-400 mb-1">Transit & Connectivity</h5>
                                <p className="text-[10px] text-slate-500 font-light leading-relaxed">{m.checklist.transport}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {/* Bouncing Dots Custom Typing loader */}
            {isProcessing && (
              <div className="flex justify-start items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#003A8C] to-[#0B4ABF] flex items-center justify-center text-white text-[10px] font-bold shrink-0 shadow-sm mt-0.5">
                  RA
                </div>
                <div className="p-4 rounded-[1.75rem] rounded-tl-none bg-white border border-slate-200/50 shadow-card flex flex-col gap-1 max-w-[200px]">
                  <span className="text-[8px] text-[#0056D6] font-bold tracking-wider uppercase">Grounding RAG...</span>
                  <div className="flex gap-1.5 items-center py-2 px-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Footer Input Area */}
          <div className="p-6 border-t border-slate-100 bg-white/50 backdrop-blur-md relative z-10">
            {/* Context awareness indicator floating pills */}
            {messages.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-3 mb-2 scrollbar-none flex-nowrap shrink-0">
                <button
                  onClick={() => handleSendMessage("Are there any flats or rooms available in the same budget?")}
                  className="bg-white/80 hover:bg-white text-[10px] font-semibold text-slate-600 px-3 py-1.5 rounded-full border border-slate-200 hover:border-[#0056D6] hover:text-[#0056D6] transition-all whitespace-nowrap shadow-sm shrink-0"
                >
                  🔍 Try Alternative properties
                </button>
                <button
                  onClick={() => handleSendMessage("Are the PG owners verified?")}
                  className="bg-white/80 hover:bg-white text-[10px] font-semibold text-slate-600 px-3 py-1.5 rounded-full border border-slate-200 hover:border-[#0056D6] hover:text-[#0056D6] transition-all whitespace-nowrap shadow-sm shrink-0"
                >
                  🛡️ Verification Checks
                </button>
                <button
                  onClick={() => handleSendMessage("How can I finalize or book a visit?")}
                  className="bg-white/80 hover:bg-white text-[10px] font-semibold text-slate-600 px-3 py-1.5 rounded-full border border-slate-200 hover:border-[#0056D6] hover:text-[#0056D6] transition-all whitespace-nowrap shadow-sm shrink-0"
                >
                  📅 Guide me through booking
                </button>
              </div>
            )}

            {/* Input Bar */}
            <div className="flex gap-3 items-center">
              {/* Voice microphone button */}
              <button
                onClick={toggleListening}
                className={`w-12 h-12 rounded-full border flex items-center justify-center shrink-0 shadow-sm transition-all duration-300 ${
                  isListening
                    ? "bg-red-500 border-red-600 text-white animate-pulse"
                    : "bg-slate-100 hover:bg-slate-200/75 border-slate-200 text-slate-600"
                }`}
                title={isListening ? "Stop listening" : "Speech-to-text Voice query"}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </button>

              {/* Chat Text area input */}
              <div className="flex-1 relative bg-slate-50 border border-slate-200 rounded-[1.75rem] shadow-inner overflow-hidden focus-within:border-[#0056D6] focus-within:bg-white transition-all">
                <textarea
                  rows={1}
                  className="w-full pl-5 pr-14 py-4 text-xs font-light text-slate-700 bg-transparent border-0 outline-none resize-none scrollbar-none max-h-24 h-12 leading-relaxed flex items-center"
                  placeholder={isListening ? "Listening..." : "Ask Roomzy AI assistant... (e.g. Noida flat under 12k with mess)"}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />

                {/* Send Button */}
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!inputText.trim() || isProcessing}
                  className={`absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center shadow-sm transition-all ${
                    inputText.trim() && !isProcessing
                      ? "bg-[#0056D6] text-white hover:bg-[#1D4ED8]"
                      : "bg-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                  title="Send query"
                >
                  <svg className="w-4 h-4 transform rotate-95" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>
    </main>
  );
}
