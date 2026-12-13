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

/* The "Ask me" sticker's panel: a chat about Abdullah, answered by /api/chat.
   The messages live in the sheet, so peeling other stickers and coming back keeps them. */
export function Chat({ msgs, setMsgs, back }: { msgs: ChatMsg[]; setMsgs: Dispatch<SetStateAction<ChatMsg[]>>; back: () => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const list = useRef<HTMLDivElement>(null);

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
    <div className="s-pane s-chat">
      <div className="s-pane__top">
        <button type="button" className="s-btn s-btn--sm" onClick={back}>Stick it back</button>
        <span className="s-pane__no">Ask me</span>
      </div>
      <div className="s-chat__list" ref={list} aria-live="polite">
        <p className="s-chat__msg s-chat__msg--bot">Hi! I’m a small AI that knows Abdullah’s work: his projects, jobs, tools and awards. Ask me anything about him.</p>
        {msgs.map((m, i) => (
          <p key={i} className={`s-chat__msg s-chat__msg--${m.role === "user" ? "me" : "bot"}`}>
            {m.role === "assistant" ? <Linked text={m.content} /> : m.content}
          </p>
        ))}
        {busy && <p className="s-chat__msg s-chat__msg--bot s-chat__typing" aria-label="Thinking"><span /><span /><span /></p>}
        {err && <p className="s-chat__err">{err} <a href={`mailto:${EMAIL}`}>Email him</a></p>}
      </div>
      {msgs.length === 0 && (
        <div className="s-chat__sugs">
          {SUGGESTIONS.map((s) => <button key={s} type="button" className="s-chip s-chat__sug" onClick={() => ask(s)}>{s}</button>)}
        </div>
      )}
      <form className="s-chat__form" onSubmit={submit}>
        <label className="s-chat__label" htmlFor="s-chat-q">Your question</label>
        <input id="s-chat-q" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about his work…" maxLength={600} autoComplete="off" />
        <button type="submit" className="s-btn s-btn--dark s-btn--sm" disabled={busy || !text.trim()}>Send</button>
      </form>
      <p className="s-chat__note">Answers come from a free open-source model and can be wrong. The facts are on this page.</p>
    </div>
  );
}
