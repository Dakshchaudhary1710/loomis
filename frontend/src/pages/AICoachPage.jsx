import "./AICoachPage.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FiBookOpen,
  FiCalendar,
  FiCode,
  FiBarChart2,
  FiPlus,
  FiSearch,
  FiSend,
  FiTrash2,
  FiMenu,
  FiX,
  FiCpu,
} from "react-icons/fi";
import { useWorkspace } from "../context/WorkspaceContext";
import { readStorage, readStorageString, STORAGE_KEYS, writeStorage } from "../utils/storage";
import { Badge, Button, EmptyState } from "../components/workspace/WorkspaceUI";
import MarkdownRenderer from "../components/workspace/MarkdownRenderer";

const CAPABILITIES = [
  {
    id: "tutor",
    label: "AI Tutor",
    short: "Step-by-step concepts & patterns",
    icon: FiBookOpen,
    suggestions: [
      "Explain Sliding Window invariants with a simple example",
      "Walk me through Binary Search on answer spaces",
    ],
  },
  {
    id: "planner",
    label: "AI Study Planner",
    short: "Personalized weekly schedules",
    icon: FiCalendar,
    suggestions: [
      "Build a 2-week internship revision plan (2 hrs/day)",
      "How should I split time between DSA and projects?",
    ],
  },
  {
    id: "practice",
    label: "Practice Recommendations",
    short: "Targeted problems from your gaps",
    icon: FiCode,
    suggestions: [
      "Recommend 3 medium problems for my weakest patterns",
      "What should I solve after Two Sum and Valid Palindrome?",
    ],
  },
  {
    id: "analysis",
    label: "Performance Analysis",
    short: "Mistakes & weak area diagnosis",
    icon: FiBarChart2,
    suggestions: [
      "Analyze my current pattern coverage and blind spots",
      "Why do I keep getting off-by-one errors in Binary Search?",
    ],
  },
];

const CONTEXT_OPTIONS = [
  "General CS Prep",
  "Sliding Window",
  "Binary Search",
  "Trees & Recursion",
  "Graphs (BFS / DFS)",
  "Dynamic Programming",
  "Resume & Job Match",
];

function createConversation(title = "New session", mode = "tutor", firstName = "there") {
  const id = `conv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  return {
    id,
    title,
    mode,
    updatedAt: new Date().toISOString(),
    messages: [
      {
        id: `msg_${Date.now()}`,
        role: "assistant",
        content: `Hi ${firstName}. Select a capability above (**Tutor**, **Study Planner**, **Practice**, or **Performance**) or ask a specific question. Responses here are local preview demonstrations until a backend AI service is connected.`,
      },
    ],
  };
}

function buildPreviewReply(text, mode, contextLabel, profile, solvedCount) {
  const lower = text.toLowerCase();

  if (lower.includes("resume") || lower.includes("ats") || lower.includes("job match")) {
    return `### Resume Feedback Summary

1. **Quantify impact** — Frame each project bullet with outcome + metric (e.g., *"Reduced API p95 latency by 32% using Redis caching"*).
2. **Evidence alignment** — Make sure skills you already know (like **TypeScript**, **Docker**, or **SQL indexing**) appear inside concrete project descriptions rather than only in a skills list.
3. **Prioritize gaps** — Focus on 2 high-priority missing skills first rather than trying to add everything at once.`;
  }

  if (mode === "planner" || lower.includes("plan") || lower.includes("schedule")) {
    return `### Suggested 7-Day Focus Plan (${contextLabel})

1. **Days 1–2 (Core Intuition)** — Read recognition cues and solve 2 Easy problems to lock in the template.
2. **Days 3–4 (Pattern Variations)** — Solve 3 Medium problems and write a 3-line summary of the invariant after each.
3. **Day 5 (Timed Check)** — Attempt 1 unseen Medium problem in 25 minutes without hints.
4. **Days 6–7 (Revision & Notes)** — Re-solve any problem you hesitated on from memory.

You can customize and track this schedule inside **Study Plan**.`;
  }

  if (mode === "practice" || lower.includes("recommend") || lower.includes("problem")) {
    return `### Recommended Next Problems (${contextLabel})

Based on your current progress (**${solvedCount} solved**), here is a balanced progression:

- **Warm-up (Easy):** *Valid Parentheses* — builds clean stack invariant habits.
- **Core Rep (Medium):** *Longest Substring Without Repeating Characters* — strengthens shrink/expand window logic.
- **Stretch (Medium):** *Course Schedule* — practices cycle detection and topological ordering.

Open **Practice → Pattern Detail** to launch the coding workspace directly.`;
  }

  if (mode === "analysis" || lower.includes("mistake") || lower.includes("blind spot") || lower.includes("off-by-one")) {
    return `### Quick Diagnostic: ${contextLabel}

Three common failure patterns worth checking on your next attempt:

- **Boundary invariants:** Decide whether your interval is closed \`[lo, hi]\` or half-open \`[lo, hi)\` before writing the loop.
- **State resets:** Confirm what variable updates when shrinking a window or returning from a recursive branch.
- **Edge cases first:** Dry-run empty input, single element, and duplicate values before submitting.

*Note: Deeper mistake tracking will connect automatically once the backend analytics API is integrated.*`;
  }

  return `### Step-by-Step Guide: ${contextLabel}

Let's break **"${text.slice(0, 72)}"** into three parts:

1. **Recognize the pattern** — Look for monotonic conditions, contiguous ranges, or overlapping subproblems.
2. **Write the clean invariant** — State what stays true at the start of every loop iteration or recursive call.
3. **Dry-run a small template:**

\`\`\`javascript
// Minimal two-pointer / window skeleton
let left = 0;
for (let right = 0; right < arr.length; right++) {
  // expand state with arr[right]
  while (/* constraint violated */ false) {
    // shrink state with arr[left]
    left++;
  }
}
\`\`\`

Reply with a specific problem or constraint, ${profile.name.split(" ")[0]}, and we can trace it together.`;
}

function groupByDate(list) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today.getTime() - 86400000);

  const groups = { Today: [], Yesterday: [], Earlier: [] };
  [...list]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .forEach((c) => {
      const d = new Date(c.updatedAt);
      d.setHours(0, 0, 0, 0);
      if (d.getTime() === today.getTime()) groups.Today.push(c);
      else if (d.getTime() === yesterday.getTime()) groups.Yesterday.push(c);
      else groups.Earlier.push(c);
    });

  return Object.entries(groups).filter(([, items]) => items.length > 0);
}

export default function AICoachPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, practiceProgress } = useWorkspace();

  const firstName = profile.name.split(" ")[0] || "there";

  const [conversations, setConversations] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.aiConversations, null);
    if (Array.isArray(saved) && saved.length > 0) {
      return saved.map((c) => ({
        ...c,
        mode: c.mode || "tutor",
        messages: Array.isArray(c.messages) ? c.messages : [],
      }));
    }
    return [createConversation("Interview Prep Session", "tutor", firstName)];
  });

  // Safe activeId initialization: never keep a stale ID pointing to a deleted chat
  const [activeId, setActiveId] = useState(() => {
    const savedId = readStorageString(STORAGE_KEYS.aiActiveId, "");
    const savedList = readStorage(STORAGE_KEYS.aiConversations, null);
    if (Array.isArray(savedList) && savedList.some((c) => c.id === savedId)) {
      return savedId;
    }
    return null;
  });

  const resolvedActiveId = useMemo(() => {
    if (activeId && conversations.some((c) => c.id === activeId)) return activeId;
    return conversations[0]?.id || null;
  }, [activeId, conversations]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === resolvedActiveId) || conversations[0],
    [conversations, resolvedActiveId]
  );

  const [mode, setMode] = useState("tutor");
  const [contextTopic, setContextTopic] = useState("General CS Prep");
  const [query, setQuery] = useState("");
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  const scrollRef = useRef(null);
  const replyTimerRef = useRef(null);
  const handledPromptRef = useRef(null);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.aiConversations, conversations);
  }, [conversations]);

  useEffect(() => {
    if (resolvedActiveId) {
      writeStorage(STORAGE_KEYS.aiActiveId, resolvedActiveId);
    }
  }, [resolvedActiveId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [activeConversation?.messages?.length, isTyping]);

  useEffect(() => {
    return () => clearTimeout(replyTimerRef.current);
  }, []);

  const sendMessage = useCallback(
    (text, targetConvId = resolvedActiveId, targetMode = mode) => {
      const trimmed = (text || "").trim();
      if (!trimmed || !targetConvId || isTyping) return;

      const userMsg = {
        id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        role: "user",
        content: trimmed,
      };

      setInput("");
      setIsTyping(true);

      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== targetConvId) return c;
          const isFirstUser = !c.messages.some((m) => m.role === "user");
          const nextTitle = isFirstUser
            ? trimmed.length > 32
              ? `${trimmed.slice(0, 32)}…`
              : trimmed
            : c.title;
          return {
            ...c,
            title: nextTitle,
            mode: targetMode,
            updatedAt: new Date().toISOString(),
            messages: [...c.messages, userMsg],
          };
        })
      );

      clearTimeout(replyTimerRef.current);
      replyTimerRef.current = setTimeout(() => {
        const replyText = buildPreviewReply(
          trimmed,
          targetMode,
          contextTopic,
          profile,
          practiceProgress.solvedIds.length
        );
        const botMsg = {
          id: `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          role: "assistant",
          content: replyText,
        };
        setConversations((prev) =>
          prev.map((c) =>
            c.id === targetConvId
              ? {
                  ...c,
                  updatedAt: new Date().toISOString(),
                  messages: [...c.messages, botMsg],
                }
              : c
          )
        );
        setIsTyping(false);
      }, 550);
    },
    [resolvedActiveId, mode, isTyping, contextTopic, profile, practiceProgress.solvedIds.length]
  );

  // Handle cross-route prompt handoff (e.g., from Resume Analyzer, Dashboard, Practice)
  useEffect(() => {
    const incomingPrompt = location.state?.prompt;
    if (!incomingPrompt || handledPromptRef.current === incomingPrompt) return;
    handledPromptRef.current = incomingPrompt;

    const newConv = createConversation(
      incomingPrompt.slice(0, 30) + (incomingPrompt.length > 30 ? "…" : ""),
      incomingPrompt.toLowerCase().includes("resume") ? "analysis" : "tutor",
      firstName
    );
    setConversations((prev) => [newConv, ...prev]);
    setActiveId(newConv.id);
    if (incomingPrompt.toLowerCase().includes("resume")) {
      setContextTopic("Resume & Job Match");
      setMode("analysis");
    }
    navigate(location.pathname, { replace: true, state: {} });

    // Queue send cleanly for the newly created conversation
    clearTimeout(replyTimerRef.current);
    replyTimerRef.current = setTimeout(() => {
      sendMessage(incomingPrompt, newConv.id, newConv.mode);
    }, 60);
  }, [location.pathname, location.state, navigate, firstName, sendMessage]);

  const handleNewChat = () => {
    const fresh = createConversation("New session", mode, firstName);
    setConversations((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setMobileHistoryOpen(false);
  };

  // Pure delete updater — avoids side effects inside setConversations
  const handleDeleteChat = (id) => {
    const remaining = conversations.filter((c) => c.id !== id);
    if (remaining.length === 0) {
      const fresh = createConversation("New session", mode, firstName);
      setConversations([fresh]);
      setActiveId(fresh.id);
      return;
    }
    setConversations(remaining);
    if (resolvedActiveId === id) {
      setActiveId(remaining[0].id);
    }
  };

  const filteredConversations = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => c.title.toLowerCase().includes(q));
  }, [conversations, query]);

  const groupedHistory = useMemo(() => groupByDate(filteredConversations), [filteredConversations]);
  const activeCapability = CAPABILITIES.find((c) => c.id === mode) || CAPABILITIES[0];

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="lm-page lm-page--flush ai-shell">
      {mobileHistoryOpen && (
        <div
          className="ai-history-backdrop"
          onClick={() => setMobileHistoryOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* History Rail */}
      <aside className={`ai-history ${mobileHistoryOpen ? "is-open" : ""}`} aria-label="Conversation history">
        <div className="ai-history__head">
          <h2>Sessions</h2>
          <div style={{ display: "flex", gap: 4 }}>
            <Button size="sm" variant="secondary" onClick={handleNewChat}>
              <FiPlus size={13} /> New
            </Button>
            <button
              type="button"
              className="lm-icon-btn ai-history__mobile-close"
              onClick={() => setMobileHistoryOpen(false)}
              aria-label="Close session history"
            >
              <FiX size={15} />
            </button>
          </div>
        </div>

        <div className="lm-search-field ai-history__search">
          <FiSearch aria-hidden="true" />
          <input
            type="text"
            className="lm-input"
            placeholder="Filter sessions…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter conversation sessions"
          />
        </div>

        <div className="ai-history__list">
          {groupedHistory.length === 0 ? (
            <EmptyState
              icon={FiSearch}
              title="No sessions"
              description="Try a different search or start a new session."
            />
          ) : (
            groupedHistory.map(([label, items]) => (
              <div key={label} className="ai-history__group">
                <div className="ai-history__label">{label}</div>
                {items.map((conv) => {
                  const isActive = conv.id === resolvedActiveId;
                  return (
                    <div
                      key={conv.id}
                      className={`ai-history__row ${isActive ? "is-active" : ""}`}
                    >
                      <button
                        type="button"
                        className="ai-history__item"
                        onClick={() => {
                          setActiveId(conv.id);
                          setMode(conv.mode || "tutor");
                          setMobileHistoryOpen(false);
                        }}
                      >
                        <span className="ai-history__title">{conv.title}</span>
                      </button>
                      <button
                        type="button"
                        className="lm-icon-btn ai-history__del"
                        onClick={() => handleDeleteChat(conv.id)}
                        aria-label={`Delete ${conv.title}`}
                        title="Delete session"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Main Unified Assistant Pane */}
      <section className="ai-main">
        {/* Top bar: Mode selector + context */}
        <header className="ai-topbar">
          <div className="ai-topbar__left">
            <button
              type="button"
              className="lm-icon-btn ai-history-toggle"
              onClick={() => setMobileHistoryOpen(true)}
              aria-label="Open session history"
            >
              <FiMenu size={16} />
            </button>

            <div className="ai-modes" role="tablist" aria-label="AI capability modes">
              {CAPABILITIES.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={mode === id}
                  className={`ai-mode-pill ${mode === id ? "is-active" : ""}`}
                  onClick={() => setMode(id)}
                >
                  <Icon size={13} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="ai-context-wrap">
            <label htmlFor="ai-context-select" className="ai-context-label">
              Context
            </label>
            <select
              id="ai-context-select"
              className="lm-select ai-context-select"
              value={contextTopic}
              onChange={(e) => setContextTopic(e.target.value)}
            >
              {CONTEXT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        </header>

        {/* Sub-bar */}
        <div className="ai-subbar">
          <div className="ai-subbar__info">
            <FiCpu size={13} aria-hidden="true" />
            <span>
              <strong>{activeCapability.label}</strong> — Your AI learning assistant for explanations, study planning, practice recommendations and performance insights.
            </span>
          </div>
          <Badge tone="neutral">Preview mode</Badge>
        </div>

        {/* Messages */}
        <div className="ai-messages" ref={scrollRef}>
          <div className="ai-messages__inner">
            {(activeConversation?.messages || []).map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div key={msg.id} className={`ai-msg ${isUser ? "is-user" : "is-assistant"}`}>
                  <div className="ai-msg__role">{isUser ? profile.name.split(" ")[0] : "Loomis AI"}</div>
                  <div className="ai-msg__bubble">
                    {isUser ? <p className="ai-msg__user-text">{msg.content}</p> : <MarkdownRenderer content={msg.content} />}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="ai-msg is-assistant">
                <div className="ai-msg__role">Loomis AI</div>
                <div className="ai-msg__bubble ai-msg__typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Composer */}
        <div className="ai-composer">
          <div className="ai-suggestions">
            {activeCapability.suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="ai-suggestion-chip"
                onClick={() => sendMessage(suggestion)}
                disabled={isTyping}
              >
                {suggestion}
              </button>
            ))}
          </div>

          <div className="ai-input-box">
            <textarea
              className="ai-input"
              placeholder={`Ask ${activeCapability.label} about ${contextTopic}…`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
              aria-label="Message Loomis AI"
            />
            <div className="ai-input-box__foot">
              <span className="lm-section-meta">Enter to send · Shift + Enter for new line</span>
              <Button
                variant="primary"
                size="sm"
                onClick={() => sendMessage(input)}
                disabled={isTyping || !input.trim()}
              >
                <FiSend size={13} /> Send
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
