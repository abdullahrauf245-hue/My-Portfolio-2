import { useEffect, useRef, useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import { EMAIL } from "@/site/data";

export type ChatMsg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What does he do at ImagineArt?",
  "Show me his AI projects",
  "What did Khabardar win?",
  "Is he open to internships?",
];

/* Turns the links in a reply into real links. The replies should be plain text, but small models
   still slip into markdown now and then, so [text](url), **bold** and [slug] tags are tidied first. */
function Linked({ text }: { text: string }) {
  text = text
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "$1: $2")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/ ?\[[a-z0-9-]+\](?!\()/g, "")
    .replace(/^\s*[-*] /gm, "• ");
  const parts = text.split(/(https?:\/\/[^\s)]+)/g);
  return <>{parts.map((p, i) => {
    if (!/^https?:\/\//.test(p)) return p;
    const url = p.replace(/[.,;:!?]+$/, "");
    const rest = p.slice(url.length);
    return <span key={i}><a href={url} target={url.includes(location.host) ? undefined : "_blank"} rel="noreferrer">{url.replace(/^https?:\/\/(www\.)?/, "")}</a>{rest}</span>;
  })}</>;
}

/* The "Ask me" panel: a chat about Abdullah, answered by /api/chat.
   The messages live in Town, so closing the panel and opening it again keeps them. */
export function Chat({ msgs, setMsgs, close }: { msgs: ChatMsg[]; setMsgs: Dispatch<SetStateAction<ChatMsg[]>>; close: () => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    input.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", key);
    return () => { removeEventListener("keydown", key); opener?.focus({ preventScroll: true }); };
  }, []);

  // A phone keyboard covers the page or shrinks it, so the panel moves into the part that is left.
  useEffect(() => {
    const v = window.visualViewport;
    if (!v) return;
    const fit = () => {
      const el = panel.current!;
      const up = v.scale < 1.05 && (v.height < 460 || v.height < document.documentElement.clientHeight - 120);
      el.classList.toggle("tight", up);
      Object.assign(el.style, up ? { top: `${v.offsetTop + 8}px`, bottom: "auto", height: `${Math.min(600, v.height - 16)}px` } : { top: "", bottom: "", height: "" });
      if (list.current) list.current.scrollTop = list.current.scrollHeight;
    };
    fit();
    v.addEventListener("resize", fit);
    v.addEventListener("scroll", fit);
    return () => { v.removeEventListener("resize", fit); v.removeEventListener("scroll", fit); };
  }, []);

  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" }); }, [msgs, busy, err]);

  async function ask(q: string) {
    q = q.trim();
    if (!q || busy) return;
    const next: ChatMsg[] = [...msgs, { role: "user", content: q }];
    setMsgs(next);
    setText("");
    setErr("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: next }) });
      const data = await res.json().catch(() => ({})) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) throw new Error(data.error || "Something went wrong.");
      setMsgs([...next, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent) { e.preventDefault(); ask(text); }

  return (
    <div className="chat" ref={panel} role="dialog" aria-label="Ask about Abdullah">
      <div className="chat-top">
        <b>Ask about me</b>
        <button type="button" className="btn" onClick={close}>Close</button>
      </div>
      <div className="chat-list" ref={list} aria-live="polite">
        <p className="msg msg-bot">Hi! I’m a small AI that knows Abdullah’s work: his projects, jobs, tools and awards. Ask me anything about him.</p>
        {msgs.map((m, i) => (
          <p key={i} className={`msg msg-${m.role === "user" ? "me" : "bot"}`}>
            {m.role === "assistant" ? <Linked text={m.content} /> : m.content}
          </p>
        ))}
        {busy && <p className="msg msg-bot typing" aria-label="Thinking"><span /><span /><span /></p>}
        {err && <p className="chat-err">{err} <a href={`mailto:${EMAIL}`}>Email him</a></p>}
      </div>
      {msgs.length === 0 && (
        <div className="chat-sugs">
          {SUGGESTIONS.map((s) => <button key={s} type="button" className="btn" onClick={() => ask(s)}>{s}</button>)}
        </div>
      )}
      <form className="chat-form" onSubmit={submit}>
        <label className="sr" htmlFor="chat-q">Your question</label>
        <input ref={input} id="chat-q" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about his work…" maxLength={600} autoComplete="off" />
        <button type="submit" className="btn main" disabled={busy || !text.trim()}>Send</button>
      </form>
      <p className="chat-note">Answers come from a free open-source model and can be wrong. The facts are on this page.</p>
    </div>
  );
}
