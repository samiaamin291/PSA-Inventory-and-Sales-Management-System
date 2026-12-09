import { useRef, useState } from "react";
import { ArrowUp, BookOpen, ExternalLink, Globe2, RotateCcw, Sparkles } from "lucide-react";
import { apiFetch, apiUrl } from "../api";
import "./KnowledgeChat.css";

const API = apiUrl("knowledge/ask");
const suggestions = [
  "Why is the sky blue?",
  "Who was the first person on the Moon?",
  "How do solar panels make electricity?",
];

function KnowledgeChat() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [searchWeb, setSearchWeb] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  const sendQuestion = async (value = question) => {
    const cleanQuestion = value.trim();
    if (!cleanQuestion || loading) return;

    const history = messages.slice(-6).map(({ role, content }) => ({ role, content }));
    setMessages((previous) => [...previous, { role: "user", content: cleanQuestion }]);
    setQuestion("");
    setError("");
    setLoading(true);

    try {
      const response = await apiFetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: cleanQuestion, searchWeb, history }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not get an answer.");
      setMessages((previous) => [...previous, {
        role: "assistant",
        content: data.answer,
        sources: data.sources || [],
        searchedWeb: data.searchedWeb,
        matchedDataset: data.matchedDataset,
      }]);
      window.requestAnimationFrame(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }));
    } catch (requestError) {
      setError(requestError.message || "Could not reach the chatbot.");
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([]);
    setError("");
  };

  return (
    <section className="knowledge-page">
      <div className="knowledge-heading">
        <div>
          <span className="knowledge-eyebrow"><Sparkles size={14} /> YOUR LOCAL AI ASSISTANT</span>
          <h1>General Knowledge</h1>
          <p>Ask a question. The assistant checks its starter knowledge and can search Wikipedia for more information.</p>
        </div>
        {messages.length > 0 && <button className="knowledge-reset" type="button" onClick={resetChat}><RotateCcw size={15} /> New chat</button>}
      </div>

      <div className="knowledge-card">
        {messages.length === 0 ? (
          <div className="knowledge-welcome">
            <div className="knowledge-orb"><Sparkles size={25} /></div>
            <h2>What would you like to learn?</h2>
            <p>Answers come from the starter dataset or, when needed, Wikipedia search results.</p>
            <div className="knowledge-suggestions">
              {suggestions.map((suggestion) => <button type="button" key={suggestion} onClick={() => sendQuestion(suggestion)}>{suggestion}<ArrowUp size={14} /></button>)}
            </div>
          </div>
        ) : (
          <div className="knowledge-conversation" aria-live="polite">
            {messages.map((message, index) => (
              <article className={`knowledge-message ${message.role}`} key={`${message.role}-${index}`}>
                <div className="knowledge-avatar">{message.role === "assistant" ? <Sparkles size={16} /> : "You"}</div>
                <div className="knowledge-message-body">
                  <strong>{message.role === "assistant" ? "Knowledge Assistant" : "You"}</strong>
                  <p>{message.content}</p>
                  {message.role === "assistant" && (message.sources?.length > 0 || message.matchedDataset) && (
                    <div className="knowledge-sources">
                      <span>{message.searchedWeb ? <><Globe2 size={13} /> Web sources</> : <><BookOpen size={13} /> Starter dataset</>}</span>
                      {message.sources?.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title}<ExternalLink size={12} /></a>)}
                    </div>
                  )}
                </div>
              </article>
            ))}
            {loading && <div className="knowledge-thinking"><span /><span /><span /> Searching and preparing an answer…</div>}
            <div ref={endRef} />
          </div>
        )}

        {error && <div className="knowledge-error" role="alert">{error}</div>}

        <form className="knowledge-composer" onSubmit={(event) => { event.preventDefault(); sendQuestion(); }}>
          <label className="knowledge-input-label" htmlFor="knowledge-question">Your question</label>
          <textarea id="knowledge-question" value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendQuestion(); } }} placeholder="Ask anything you’re curious about…" maxLength={500} rows={2} />
          <div className="knowledge-composer-bottom">
            <label className="knowledge-web-toggle"><input type="checkbox" checked={searchWeb} onChange={(event) => setSearchWeb(event.target.checked)} /><Globe2 size={15} /> Search the web for this question</label>
            <button className="knowledge-send" type="submit" disabled={!question.trim() || loading} aria-label="Send question"><ArrowUp size={18} /></button>
          </div>
        </form>
      </div>
      <p className="knowledge-disclaimer">AI can make mistakes. Check the linked sources, especially for important information.</p>
    </section>
  );
}

export default KnowledgeChat;
