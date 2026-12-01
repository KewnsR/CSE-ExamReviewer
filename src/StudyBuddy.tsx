import { useEffect, useRef, useState } from "react";

export type StudySuggestion = {
  message: string;
  actionLabel: string;
  onAction: () => void;
};

type StudyBuddyProps = {
  suggestions: readonly [StudySuggestion, StudySuggestion, StudySuggestion];
};

type Mood = "idle" | "poke" | "cheer";

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useTypewriter(text: string, speed = 16) {
  const [out, setOut] = useState("");

  useEffect(() => {
    if (reducedMotion()) {
      setOut(text);
      return;
    }

    let index = 0;
    setOut("");
    const timer = window.setInterval(() => {
      index += 1;
      setOut(text.slice(0, index));
      if (index >= text.length) window.clearInterval(timer);
    }, speed);

    return () => window.clearInterval(timer);
  }, [text, speed]);

  return out;
}

export default function StudyBuddy({ suggestions }: StudyBuddyProps) {
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(true);
  const [mood, setMood] = useState<Mood>("idle");
  const buddyRef = useRef<SVGSVGElement>(null);
  const moodTimer = useRef<number | null>(null);
  const suggestion = suggestions[suggestionIndex];
  const typed = useTypewriter(suggestion.message);

  function flash(next: Mood) {
    if (moodTimer.current !== null) window.clearTimeout(moodTimer.current);
    setMood(next);
    moodTimer.current = window.setTimeout(() => {
      setMood("idle");
      moodTimer.current = null;
    }, 700);
  }

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const element = buddyRef.current;
      if (!element) return;

      const bounds = element.getBoundingClientRect();
      const dx = event.clientX - (bounds.left + bounds.width / 2);
      const dy = event.clientY - (bounds.top + bounds.height * 0.45);
      const distance = Math.hypot(dx, dy) || 1;
      const reach = Math.min(distance / 220, 1) * 5;
      element.style.setProperty("--px", `${(dx / distance) * reach}px`);
      element.style.setProperty("--py", `${(dy / distance) * reach}px`);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => () => {
    if (moodTimer.current !== null) window.clearTimeout(moodTimer.current);
  }, []);

  return (
    <div className="study-buddy-widget" onKeyDown={(event) => {
      if (event.key === "Escape") setIsOpen(false);
    }}>
      {isOpen && (
        <div id="study-buddy-suggestion" className="study-buddy-bubble">
          <p className="sr-only" aria-live="polite">{suggestion.message}</p>
          <p className="study-buddy-text" aria-hidden="true" key={suggestionIndex}>
            {typed}<span className="study-buddy-caret" />
          </p>
          <div className="study-buddy-actions">
            <button
              type="button"
              className="study-buddy-action"
              onClick={() => {
                suggestion.onAction();
                flash("cheer");
              }}
            >
              {suggestion.actionLabel}
            </button>
            <button
              type="button"
              className="study-buddy-next"
              onClick={() => setSuggestionIndex((index) => (index + 1) % suggestions.length)}
            >
              Another tip
            </button>
          </div>
          <div className="study-buddy-dots">
            {suggestions.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Show tip ${index + 1}`}
                aria-current={index === suggestionIndex}
                className={index === suggestionIndex ? "is-active" : ""}
                onClick={() => setSuggestionIndex(index)}
              />
            ))}
          </div>
        </div>
      )}
      <button
        type="button"
        className={`study-buddy-trigger is-${mood}`}
        aria-label={isOpen ? "Hide study suggestion" : "Show study suggestion"}
        aria-expanded={isOpen}
        aria-controls={isOpen ? "study-buddy-suggestion" : undefined}
        onPointerEnter={() => flash("poke")}
        onClick={() => {
          setIsOpen((open) => !open);
          flash("poke");
        }}
      >
        <svg ref={buddyRef} className="study-buddy" viewBox="0 0 240 300" aria-hidden="true">
          <defs>
            <linearGradient id="buddy-berry" x1="0.15" x2="0.85" y1="0" y2="1">
              <stop offset="0%" stopColor="#ff6f73" />
              <stop offset="45%" stopColor="#f0284a" />
              <stop offset="100%" stopColor="#a50f33" />
            </linearGradient>
            <linearGradient id="buddy-limb" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#e4203f" />
              <stop offset="100%" stopColor="#b8142f" />
            </linearGradient>
            <linearGradient id="buddy-leaf" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="#b6f06a" />
              <stop offset="55%" stopColor="#3fae4a" />
              <stop offset="100%" stopColor="#14683c" />
            </linearGradient>
            <linearGradient id="buddy-shoe" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#f1dcd2" />
            </linearGradient>
            <radialGradient id="buddy-eye" cx="34%" cy="26%" r="76%">
              <stop offset="0%" stopColor="#3f6580" />
              <stop offset="40%" stopColor="#14324a" />
              <stop offset="100%" stopColor="#06141e" />
            </radialGradient>
            <filter id="buddy-shadow" x="-30%" y="-30%" width="160%" height="170%">
              <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#762035" floodOpacity=".28" />
            </filter>
            <filter id="buddy-soft-shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </defs>

          <ellipse
            className="study-buddy-ground-shadow"
            cx="120"
            cy="294"
            rx="52"
            ry="7"
            fill="#000"
            opacity=".28"
            filter="url(#buddy-soft-shadow)"
          />

          <g className="study-buddy-character">
            <g className="study-buddy-leg study-buddy-leg-left">
              <path d="M113 222C110 242 107 258 106 272" fill="none" stroke="url(#buddy-limb)" strokeLinecap="round" strokeWidth="8" />
              <path d="M122 285c1-9-5-17-15-17h-8c-5 0-7 4-10 7-4 4-11 4-11 10 0 1 1 1 2 1h40c1 0 2-.5 2-1Z" fill="url(#buddy-shoe)" />
              <path d="M78 285h44v3c0 2-1 3-3 3H81c-2 0-3-1-3-3Z" fill="#e11d48" />
              <path d="M97 274l9 3" fill="none" stroke="#ff8a8f" strokeLinecap="round" strokeWidth="2.5" />
            </g>
            <g className="study-buddy-leg study-buddy-leg-right">
              <path d="M127 222C130 242 133 258 134 272" fill="none" stroke="url(#buddy-limb)" strokeLinecap="round" strokeWidth="8" />
              <g transform="translate(240 0) scale(-1 1)">
                <path d="M122 285c1-9-5-17-15-17h-8c-5 0-7 4-10 7-4 4-11 4-11 10 0 1 1 1 2 1h40c1 0 2-.5 2-1Z" fill="url(#buddy-shoe)" />
                <path d="M78 285h44v3c0 2-1 3-3 3H81c-2 0-3-1-3-3Z" fill="#e11d48" />
                <path d="M97 274l9 3" fill="none" stroke="#ff8a8f" strokeLinecap="round" strokeWidth="2.5" />
              </g>
            </g>

            <g className="study-buddy-arm study-buddy-arm-left">
              <path d="M74 140C52 148 40 170 42 198" fill="none" stroke="url(#buddy-limb)" strokeLinecap="round" strokeWidth="8" />
              <g className="study-buddy-hand study-buddy-hand-left">
                <ellipse cx="42" cy="208" rx="10" ry="11" fill="url(#buddy-berry)" />
                <ellipse cx="53" cy="203" rx="4" ry="6.5" fill="url(#buddy-berry)" transform="rotate(-25 53 203)" />
              </g>
            </g>
            <g className="study-buddy-arm study-buddy-arm-right">
              <path d="M166 140C188 148 200 170 198 198" fill="none" stroke="url(#buddy-limb)" strokeLinecap="round" strokeWidth="8" />
              <g className="study-buddy-hand study-buddy-hand-right">
                <ellipse cx="198" cy="208" rx="10" ry="11" fill="url(#buddy-berry)" />
                <ellipse cx="187" cy="203" rx="4" ry="6.5" fill="url(#buddy-berry)" transform="rotate(25 187 203)" />
              </g>
            </g>

            <g className="study-buddy-body" filter="url(#buddy-shadow)">
              <path d="M120 66C98 53 73 56 60 77C45 101 50 135 61 164C74 199 98 226 120 239C142 226 166 199 179 164C190 135 195 101 180 77C167 56 142 53 120 66Z" fill="url(#buddy-berry)" />
              <path d="M69 91c-8 16-8 39-2 57" fill="none" stroke="#fff" strokeLinecap="round" strokeOpacity=".34" strokeWidth="7" />
              <path d="M171 97c6 20 3 43-6 63" fill="none" stroke="#7d0c27" strokeLinecap="round" strokeOpacity=".3" strokeWidth="7" />

              <g className="study-buddy-seeds" fill="#ffe7b0" fillOpacity=".9">
                <ellipse cx="82" cy="100" rx="2.4" ry="4.2" transform="rotate(20 82 100)" />
                <ellipse cx="158" cy="100" rx="2.4" ry="4.2" transform="rotate(-20 158 100)" />
                <ellipse cx="120" cy="86" rx="2.4" ry="4.2" />
                <ellipse cx="70" cy="130" rx="2.4" ry="4.2" transform="rotate(14 70 130)" />
                <ellipse cx="170" cy="130" rx="2.4" ry="4.2" transform="rotate(-14 170 130)" />
                <ellipse cx="81" cy="168" rx="2.4" ry="4.2" transform="rotate(-16 81 168)" />
                <ellipse cx="159" cy="168" rx="2.4" ry="4.2" transform="rotate(16 159 168)" />
                <ellipse cx="95" cy="190" rx="2.4" ry="4.2" transform="rotate(-12 95 190)" />
                <ellipse cx="145" cy="190" rx="2.4" ry="4.2" transform="rotate(12 145 190)" />
                <ellipse cx="120" cy="208" rx="2.4" ry="4.2" />
                <ellipse cx="120" cy="172" rx="2.2" ry="3.8" />
              </g>

              <ellipse cx="80" cy="141" rx="9" ry="6" fill="#ff9aa2" opacity=".62" />
              <ellipse cx="160" cy="141" rx="9" ry="6" fill="#ff9aa2" opacity=".62" />

              <g className="study-buddy-eye study-buddy-eye-left">
                <ellipse cx="101" cy="114" rx="17" ry="20" fill="#fff8ea" />
                <g className="study-buddy-pupil">
                  <ellipse cx="103" cy="116" rx="10.5" ry="13.5" fill="url(#buddy-eye)" />
                  <circle cx="106.5" cy="110" r="4" fill="#fff" />
                  <circle cx="99" cy="121" r="1.6" fill="#d9f4f4" opacity=".8" />
                </g>
              </g>
              <g className="study-buddy-eye study-buddy-eye-right">
                <ellipse cx="139" cy="114" rx="17" ry="20" fill="#fff8ea" />
                <g className="study-buddy-pupil">
                  <ellipse cx="141" cy="116" rx="10.5" ry="13.5" fill="url(#buddy-eye)" />
                  <circle cx="144.5" cy="110" r="4" fill="#fff" />
                  <circle cx="137" cy="121" r="1.6" fill="#d9f4f4" opacity=".8" />
                </g>
              </g>
              <path d="M104 145c9 11 23 11 32 0" fill="none" stroke="#6d1226" strokeLinecap="round" strokeWidth="3.5" />
            </g>

            <g className="study-buddy-leaves">
              <path d="M120 68c0-8 2-14 5-20" fill="none" stroke="#2f7a40" strokeLinecap="round" strokeWidth="5" />
              <path d="M120 67C100 68 82 60 74 46c18-4 38 2 46 21Z" fill="url(#buddy-leaf)" />
              <path d="M120 67c20 1 38-7 46-21-18-4-38 2-46 21Z" fill="url(#buddy-leaf)" />
              <path d="M120 67c-9-12-10-26-2-40 10 12 12 26 2 40Z" fill="url(#buddy-leaf)" />
              <path d="M84 50c12 3 22 8 30 14M156 50c-12 3-22 8-30 14M119 34c-1 10 0 20 1 28" fill="none" stroke="#d6f7a0" strokeLinecap="round" strokeOpacity=".7" strokeWidth="1.8" />
            </g>
          </g>
        </svg>
      </button>
    </div>
  );
}
