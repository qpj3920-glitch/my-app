"use client";

import { useState } from "react";
import { profile } from "@/lib/content";
import { sfx } from "@/lib/sfx";

type Status = "idle" | "sent";

export default function TerminalScreen({ onTransmit }: { onTransmit: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const ready = name.trim().length > 1 && email.includes("@") && message.trim().length > 3;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!ready) return;
    const subject = encodeURIComponent(`Signal from ${name.trim()}`);
    const body = encodeURIComponent(`${message.trim()}\n\n— ${name.trim()}\n${email.trim()}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    sfx.success();
    onTransmit();
    setStatus("sent");
    window.setTimeout(() => setStatus("idle"), 6000);
  };

  return (
    <div className="term-shell">
      <div className="term-bar">
        <span>inbox://{profile.email}</span>
        <span className="live">uplink {status === "sent" ? "packet away" : "linked"}</span>
      </div>

      <div style={{ display: "flex", gap: 28 }}>
        <div className="term-copy" style={{ flex: "0 0 250px" }}>
          <h3>
            Send a<br />
            signal.
          </h3>
          <p>
            Project, commission, or a question about a shader. I answer within two working days,
            Bangkok time.
          </p>
          <p style={{ color: "rgba(185,255,232,0.78)", marginBottom: 8 }}>{profile.availability}</p>
          <p style={{ margin: 0 }}>{profile.location}</p>
        </div>

        <form onSubmit={submit} className="term-fields" style={{ flex: 1 }} noValidate>
          <div className="term-field">
            <label htmlFor="signal-name">who is this</label>
            <input
              id="signal-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="your name"
              autoComplete="name"
            />
          </div>
          <div className="term-field">
            <label htmlFor="signal-email">return address</label>
            <input
              id="signal-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@studio.com"
              autoComplete="email"
            />
          </div>
          <div className="term-field full">
            <label htmlFor="signal-message">the message</label>
            <textarea
              id="signal-message"
              rows={3}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="what are we making?"
            />
          </div>
          <div className="term-actions">
            <span className="term-status" data-state={status}>
              {status === "sent" ? "mail client opened — message not sent by this page" : "ready to transmit"}
            </span>
            <button type="submit" className="term-btn" disabled={!ready}>
              transmit
            </button>
          </div>
        </form>
      </div>

      <div className="term-note">
        transmit opens your mail app with this text prefilled · nothing leaves this page on its own · audio
        on for the good version
      </div>
    </div>
  );
}
