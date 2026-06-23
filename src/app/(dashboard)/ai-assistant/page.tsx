"use client";

import { useState, useRef, useEffect } from "react";
import {
  Brain,
  Send,
  Sparkles,
  User,
  ArrowRight,
  Shield,
  HelpCircle,
  FileText,
  AlertTriangle,
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I am your MedPayOS Billing Assistant. I have audited your database. You can ask me to write appeal letters, check CPT code compliance, summarize patient ledger files, or identify revenue leaks. How can I help you today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const promptSuggestions = [
    {
      title: "Write Denial Appeal",
      prompt: "Draft an appeal letter for John Smith's denied claim #CL10023.",
      icon: AlertTriangle,
      color: "text-red-500 bg-red-50 dark:bg-red-950/20",
    },
    {
      title: "Cash Flow Forecast",
      prompt: "Show me expected cash flow forecast next 30 days.",
      icon: Sparkles,
      color: "text-brand-650 bg-brand-50 dark:bg-brand-950/20",
    },
    {
      title: "Verify Patient Balance",
      prompt: "Check Sarah's payment status and overdue balances.",
      icon: Shield,
      color: "text-blue-500 bg-blue-50 dark:bg-blue-950/20",
    },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    // Add user message
    const userMsg: Message = {
      role: "user",
      content: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      let aiContent = "";

      if (textToSend.toLowerCase().includes("appeal") || textToSend.toLowerCase().includes("cl10023")) {
        aiContent = `### Medical Billing Appeal Letter Draft
**Date:** June 23, 2026  
**To:** Claims Review Department, Aetna Premium  
**Claim Number:** CL10023  
**Patient:** John Smith  
**Policy Number:** AET-100234  

Dear Claims Administrator,

We are writing to formally appeal the denial of claim number **CL10023** for patient **John Smith**, rendered on June 20, 2026. The claim was denied under reason code **\"Missing procedure documentation\"**.

Upon audit, the procedure code submitted (**CPT 99213** - Outpatient doctor visit, 15 minutes) is fully supported by the patient's medical records under diagnosis code **ICD-10 I10** (Essential hypertension). The clinical charts signed by Dr. Sarah Johnson confirm that a physical evaluation was performed, and the encounter duration was 15 minutes.

Enclosed, please find:
1. Patient encounter clinical notes.
2. Signed provider diagnostic summary.

Please re-process this claim for the approved amount of **$240.00**.

Sincerely,  
**Billing Department**  
*MedPayOS Platform*`;
      } else if (textToSend.toLowerCase().includes("forecast") || textToSend.toLowerCase().includes("cash")) {
        aiContent = `### Next 30-Day Cash Flow Forecast

* **Expected Net Collections:** $350,000 (Calculated using clinical clearance rate of 92.9% and 12.4 average days to payer payout).
* **Billed Revenue at Delay Risk:** $40,000 (Based on unresolved scrubber audit blocks).

**AI Recommendation:** Resolve the pre-auth and submit lag warnings on active claims to capture at-risk collections.`;
      } else if (textToSend.toLowerCase().includes("sarah") || textToSend.toLowerCase().includes("payment")) {
        aiContent = `### Patient Balance Verification (Sarah Williams)

* **Patient:** Sarah Williams  
* **Outstanding balance:** $250.00 (Outstanding patient responsibility from March visit).
* **Status:** Overdue 15 Days.

**AI Action Plan:** Automated invoice dispatch has flagged this account. I recommend sending a structured **Installment Payment Plan offer** to accelerate resolution.`;
      } else if (textToSend.toLowerCase().includes("leak") || textToSend.toLowerCase().includes("revenue")) {
        aiContent = `### AI Revenue Cycle Leakage Audit
Based on analysis of your active ledger:

1. **Submission Lag Leak ($18,000 Risk):** 12 claims were submitted more than 7 days post-encounter. This delay increases denial risk by 18%.
2. **Missing Pre-Authorizations (Cardiology):** Cardiology claims show a 35% denial rate this quarter due to missing pre-authorization steps.
3. **Outstanding Patient Copays ($12,400):** Patient balances have average aging of 42 days.

**Action Plan:**
- Activate automated SMS reminders for patients with balances > 30 days.
- Restructure pre-auth verification on cardiology scheduling check-ins.`;
      } else {
        aiContent = `I have received your query: "${textToSend}".

As an AI Billing Specialist, I can assist you with coding and auditing. For demo purposes, you can use one of the pre-built prompts in the sidebar (Appeal Drafts, Cash Flow Forecast, or Patient Balance checks) to see me generate actual medical billing output! Let me know if you would like me to compile details on patient records.`;
      }

      const aiMsg: Message = {
        role: "assistant",
        content: aiContent,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] min-h-[500px]">
      {/* Title */}
      <div className="mb-4">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white flex items-center gap-2">
          <Brain className="w-8 h-8 text-brand-650" /> AI Billing Copilot
        </h1>
        <p className="text-navy-500 dark:text-navy-400 text-sm mt-0.5">
          Ask questions, draft claim appeal letters, and audit compliance guidelines.
        </p>
      </div>

      {/* Main chat window container */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-0">
        {/* Left Column - Prompt Suggestions */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          <div className="p-4 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm">
            <h4 className="text-xs font-bold text-navy-400 uppercase tracking-wider mb-4">
              AI Command Options
            </h4>
            <div className="space-y-3">
              {promptSuggestions.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.title}
                    onClick={() => handleSend(item.prompt)}
                    className="w-full text-left p-3.5 rounded-xl border border-navy-100 hover:border-brand-500 dark:border-navy-800 dark:hover:border-brand-500/50 hover:bg-navy-50/50 dark:hover:bg-navy-950/20 transition-all flex flex-col gap-2 group"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${item.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-navy-850 dark:text-white group-hover:text-brand-650 transition-colors">
                        {item.title}
                      </span>
                    </div>
                    <p className="text-[10px] text-navy-450 leading-relaxed">
                      {item.prompt.slice(0, 50)}...
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column - Chat Area */}
        <div className="lg:col-span-3 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl flex flex-col min-h-0 shadow-sm">
          {/* Messages list */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3.5 max-w-[85%] ${
                  msg.role === "user" ? "ml-auto flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`w-9.5 h-9.5 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 uppercase border
                    ${
                      msg.role === "user"
                        ? "bg-brand-50 border-brand-100 text-brand-700"
                        : "bg-navy-950 border-navy-900 text-white"
                    }`}
                >
                  {msg.role === "user" ? "U" : <Brain className="w-4 h-4" />}
                </div>

                <div
                  className={`p-4 rounded-2xl border leading-relaxed text-sm shadow-sm
                    ${
                      msg.role === "user"
                        ? "bg-brand-600 border-brand-700 text-white rounded-tr-none"
                        : "bg-navy-55/30 border-navy-100/50 dark:bg-navy-950/10 dark:border-navy-800 text-navy-850 dark:text-navy-200 rounded-tl-none whitespace-pre-line"
                    }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-3.5 max-w-[85%]">
                <div className="w-9.5 h-9.5 rounded-full flex items-center justify-center bg-navy-950 border border-navy-900 text-white flex-shrink-0">
                  <Brain className="w-4 h-4" />
                </div>
                <div className="p-4 rounded-2xl border bg-navy-55/30 border-navy-100/50 dark:bg-navy-950/10 dark:border-navy-800 text-navy-450 rounded-tl-none flex items-center gap-1">
                  <span className="w-2.5 h-2.5 bg-navy-400 rounded-full animate-bounce" />
                  <span className="w-2.5 h-2.5 bg-navy-400 rounded-full animate-bounce delay-100" />
                  <span className="w-2.5 h-2.5 bg-navy-400 rounded-full animate-bounce delay-200" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Form input */}
          <div className="p-4 border-t border-navy-100 dark:border-navy-800 bg-navy-50/20 dark:bg-navy-900/50 rounded-b-2xl">
            <div className="relative flex items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSend(input);
                }}
                placeholder="Ask about compliance codes, denial appeals, or ledger leaks..."
                className="w-full bg-white dark:bg-navy-900 border border-navy-150 dark:border-navy-800 pl-4 pr-12 py-3.5 text-sm rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all"
              />
              <button
                onClick={() => handleSend(input)}
                className="absolute right-2 p-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg active:scale-95 transition-all shadow-md"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
