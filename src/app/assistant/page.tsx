"use client";

import { useEffect, useRef, useState } from "react";
import { Card, SectionTitle, Badge, Callout } from "@/components/ui";
import { answerLocally } from "@/lib/localAssistant";
import { SITE_FAQ, TOPIC_LIST_TEXT } from "@/lib/siteDataFaq";

interface Msg {
  role: "user" | "model";
  text: string;
  /** True when the answer came from the on-device set rather than a model. */
  local?: boolean;
}

const starters = [
  "What should the offer carry as the unit electricity cost?",
  "What unit potable water cost applies?",
  "What evaporation rate in mm/yr should the pond be sized on?",
  "What distance and elevation to the evaporation pond should be priced?",
  "What minimum and maximum wastewater temperature should the design use?",
  "Give me all five site-data answers in one view.",
  "Why does Option 1 fail the river discharge limits, and what would fix it?",
  "Which items can RAMSIS manufacture and what must be bought, and why?",
];

const NOTE =
  "The five site-data answers are computed in the browser from a fixed answer set — the value to adopt, its basis, the sensitivity and the clarification to send. No model is called for them. Other questions are grounded in the dossier only: calculation sheets, equipment register, vendor analysis and estimate.";

export default function AssistantPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState<{ configured: boolean; model: string } | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/ai/chat")
      .then((r) => r.json())
      .then(setConfig)
      .catch(() => setConfig({ configured: false, model: "gemini-2.5-flash" }));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    setError(null);
    setInput("");
    const next: Msg[] = [...messages, { role: "user", text: question }];
    setMessages(next);

    // Site-data questions are answered on-device from the reviewed answer set:
    // no model, no API key, no network request. This runs first so those
    // answers never leave the browser.
    const local = answerLocally(question);
    if (local) {
      setError(null);
      setMessages([...next, { role: "model", text: local.text, local: true }]);
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (!config?.configured) {
          // No model available: stay local and show what can be answered.
          setMessages([...next, { role: "model", text: TOPIC_LIST_TEXT, local: true }]);
        } else {
          setError(data.error ?? `Request failed with HTTP ${res.status}.`);
        }
      } else {
        setMessages([...next, { role: "model", text: data.text }]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error.");
    } finally {
      setBusy(false);
    }
  }

  const notConfigured = config && !config.configured;

  return (
    <div className="space-y-5">
      <SectionTitle eyebrow="Section 9" title="Engineering assistant">
        Two answer paths in one place. The five site-data requests — electricity, potable water, evaporation, pond route
        and wastewater temperature — are answered on-device from this project's own reviewed answer set: no model, no
        key, no network call. Everything else falls through to the dossier-grounded model, which receives the blended
        inlet analysis, every calculation result, the equipment register, vendor rules and the estimate.
      </SectionTitle>

      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={config?.configured ? "green" : "amber"}>
          {config ? (config.configured ? `Live · ${config.model}` : "Not configured") : "Checking…"}
        </Badge>
        <Badge tone="slate">Server-side key only</Badge>
        <Badge tone="green">Site data on-device · no model</Badge>
        <Badge tone="slate">Transcript kept in the browser session</Badge>
      </div>

      {notConfigured && (
        <Callout title="Site data needs no key — open questions need the model key" tone="amber">
          The five site-data questions are answered in the browser and work with no key, no model and no network. For
          open questions over the dossier, add <span className="font-mono text-mist-300">GEMINI_API_KEY</span> as a
          server-side secret (never with a <span className="font-mono">NEXT_PUBLIC_</span> prefix, which would expose
          it to the browser) and restart the app. The static mirror on GitHub Pages has no server, so only the
          on-device answers work there.
        </Callout>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <Card className="flex h-[640px] flex-col overflow-hidden">
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 && (
              <div className="rounded border border-line/70 bg-ink-900/40 p-4">
                <div className="text-[12px] font-semibold text-mist-200">Ask about the package</div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-mist-400">{NOTE}</p>
                <p className="mt-2 text-[11.5px] leading-relaxed text-mist-400">
                  Useful things to ask: why a size came out where it did, what a clause requires, which vendor to
                  propose for an unlisted item, or to draft a clarification in issue-ready form.
                </p>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={`max-w-[86%] whitespace-pre-wrap rounded-lg px-3.5 py-2.5 text-[12px] leading-relaxed ${
                    m.role === "user"
                      ? "bg-teal-500/15 text-mist-200"
                      : "border border-line bg-ink-900/70 text-mist-300"
                  }`}
                >
                  {m.role === "model" && (
                    <div className="mb-1 flex flex-wrap items-center gap-2 text-[9.5px] uppercase tracking-[0.14em] text-teal-400">
                      Assistant
                      {m.local && (
                        <span className="rounded bg-teal-500/15 px-1.5 py-px text-[8.5px] tracking-[0.1em] text-teal-300">
                          on-device · no model
                        </span>
                      )}
                    </div>
                  )}
                  {m.text}
                </div>
              </div>
            ))}

            {busy && (
              <div className="flex justify-start">
                <div className="rounded-lg border border-line bg-ink-900/70 px-3.5 py-2.5 text-[12px] text-mist-400">
                  Reading the dossier…
                </div>
              </div>
            )}

            {error && (
              <div className="rounded border border-rust/40 bg-rust/10 px-3 py-2 text-[11.5px] text-rust">{error}</div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-line p-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex gap-2"
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                rows={2}
                placeholder="Ask about a calculation, a clause, a vendor or the estimate…"
                className="flex-1 resize-none rounded border border-ink-600 bg-ink-850 px-2.5 py-2 text-[12px] text-mist-200 placeholder:text-mist-400/60 focus:border-teal-500/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                className="self-stretch rounded bg-teal-500 px-4 text-[12px] font-semibold text-ink-950 disabled:cursor-not-allowed disabled:bg-ink-700 disabled:text-mist-400"
              >
                Send
              </button>
            </form>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-mist-400">
              <span>Enter to send · Shift+Enter for a new line</span>
              {messages.length > 0 && (
                <button onClick={() => setMessages([])} className="hover:text-mist-200">
                  Clear conversation
                </button>
              )}
            </div>
          </div>
        </Card>

        <div className="space-y-3">
          <Card className="p-3.5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-400">Start here</div>
            <div className="mt-2 space-y-1.5">
              {starters.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  disabled={busy}
                  className="w-full rounded border border-line/70 bg-ink-900/40 px-2.5 py-1.5 text-left text-[11px] leading-snug text-mist-300 transition-colors hover:border-teal-500/40 hover:text-mist-200 disabled:opacity-50"
                >
                  {s}
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-3.5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-400">Grounding</div>
            <ul className="mt-2 space-y-1.5 text-[10.5px] leading-relaxed text-mist-400">
              <li>RFQ {`2024B047-MR-0022 Rev B`} — scope, inlet, outlet limits, technical requirements</li>
              <li>BOD-0001 Rev 1 and BOD-0002 Rev 0 — mechanical design basis</li>
              <li>B047-ABG-03-PR-LAY-0001 Rev 4 — hazardous area classification</li>
              <li>MRC approved vendor list R1 — governing status and vendor names</li>
              <li>All 18 calculation sheets and the full equipment register</li>
              <li>The cost model and its stated assumptions</li>
            </ul>
          </Card>

          <Card className="p-3.5">
            <div className="flex items-center justify-between">
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-400">On-device</div>
              <span className="rounded bg-teal-500/15 px-1.5 py-px font-mono text-[8.5px] uppercase tracking-[0.1em] text-teal-300">
                no model
              </span>
            </div>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-mist-400">
              Fixed answers to the five RFQ data requests: the value to adopt, the evidence behind it, the sensitivity
              and the clarification text. Computed in the browser, never sent to a model.
            </p>
            <div className="mt-2 space-y-1.5">
              {SITE_FAQ.map((t) => (
                <button
                  key={t.id}
                  onClick={() => send(t.canonical)}
                  disabled={busy}
                  className="w-full rounded border border-line/70 bg-ink-900/40 px-2.5 py-1.5 text-left text-[11px] leading-snug text-mist-300 transition-colors hover:border-teal-500/40 hover:text-mist-200 disabled:opacity-50"
                >
                  {t.title}
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
