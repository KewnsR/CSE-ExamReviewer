import { useState } from "react";

export type StudySuggestion = {
  message: string;
  actionLabel: string;
  onAction: () => void;
};

type StudyBuddyProps = {
  suggestions: readonly [StudySuggestion, StudySuggestion, StudySuggestion];
};

export default function StudyBuddy({ suggestions }: StudyBuddyProps) {
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(true);
  const suggestion = suggestions[suggestionIndex];

  return (
    <div className="study-buddy-widget">
      {isOpen && (
        <div id="study-buddy-suggestion" className="study-buddy-bubble">
          <p aria-live="polite">{suggestion.message}</p>
          <div className="study-buddy-actions">
            <button type="button" className="study-buddy-action" onClick={suggestion.onAction}>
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
        </div>
      )}
      <button
        type="button"
        className="study-buddy-trigger"
        aria-label={isOpen ? "Hide study suggestion" : "Show study suggestion"}
        aria-expanded={isOpen}
        aria-controls={isOpen ? "study-buddy-suggestion" : undefined}
        onClick={() => setIsOpen((open) => !open)}
      >
        <svg className="study-buddy" viewBox="0 0 240 300" aria-hidden="true">
      <defs>
        <radialGradient id="buddy-berry" cx="32%" cy="24%" r="82%">
          <stop offset="0%" stopColor="#ff9a91" />
          <stop offset="38%" stopColor="#ff5360" />
          <stop offset="78%" stopColor="#e51e3a" />
          <stop offset="100%" stopColor="#a90d29" />
        </radialGradient>
        <linearGradient id="buddy-leaf" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#a9e85b" />
          <stop offset="48%" stopColor="#4da83f" />
          <stop offset="100%" stopColor="#176c3d" />
        </linearGradient>
        <radialGradient id="buddy-eye" cx="34%" cy="26%" r="76%">
          <stop offset="0%" stopColor="#496b82" />
          <stop offset="35%" stopColor="#18374b" />
          <stop offset="100%" stopColor="#071923" />
        </radialGradient>
        <linearGradient id="buddy-shoe" x1="0" x2="0.9" y1="0" y2="1">
          <stop offset="0%" stopColor="#ff766d" />
          <stop offset="55%" stopColor="#d92b3e" />
          <stop offset="100%" stopColor="#8e172b" />
        </linearGradient>
        <filter id="buddy-shadow" x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="7" stdDeviation="6" floodColor="#762035" floodOpacity=".24" />
        </filter>
        <filter id="buddy-soft-shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      <ellipse
        className="study-buddy-ground-shadow"
        cx="120"
        cy="283"
        rx="65"
        ry="9"
        fill="#7e3a44"
        opacity=".22"
        filter="url(#buddy-soft-shadow)"
      />

      <g className="study-buddy-character">
        <g className="study-buddy-leg study-buddy-leg-left">
          <path d="M94 231c-7 14-14 27-22 42" fill="none" stroke="#a51a30" strokeLinecap="round" strokeWidth="12" />
          <path d="M83 257c-13-3-24 3-24 12 0 10 14 17 29 14 12-2 17-11 11-18-4-5-9-7-16-8Z" fill="url(#buddy-shoe)" filter="url(#buddy-shadow)" />
          <path d="M67 268c8 5 18 5 27 1" fill="none" stroke="#ffd4a0" strokeLinecap="round" strokeWidth="4" />
          <path d="m76 264 4 4m5-5 4 4" fill="none" stroke="#fff0d6" strokeLinecap="round" strokeWidth="2" />
        </g>
        <g className="study-buddy-leg study-buddy-leg-right">
          <path d="M146 231c7 14 14 27 22 42" fill="none" stroke="#a51a30" strokeLinecap="round" strokeWidth="12" />
          <path d="M157 257c13-3 24 3 24 12 0 10-14 17-29 14-12-2-17-11-11-18 4-5 9-7 16-8Z" fill="url(#buddy-shoe)" filter="url(#buddy-shadow)" />
          <path d="M153 269c8 4 17 3 25-2" fill="none" stroke="#ffd4a0" strokeLinecap="round" strokeWidth="4" />
          <path d="m161 263 4 4m5-5 4 4" fill="none" stroke="#fff0d6" strokeLinecap="round" strokeWidth="2" />
        </g>

        <g className="study-buddy-arm study-buddy-arm-left">
          <path d="M53 151c-16 1-28 11-33 27" fill="none" stroke="#cf2339" strokeLinecap="round" strokeWidth="12" />
          <g className="study-buddy-hand study-buddy-hand-left">
            <path d="M24 172c-8-4-14 1-12 8l-5 3c-4 3-1 9 4 8l5-1-3 6c-2 5 4 8 8 4l4-6 2 6c2 5 9 3 8-3l-1-8c6-7 4-14-2-17Z" fill="url(#buddy-berry)" stroke="#b51d33" strokeLinejoin="round" strokeWidth="2" />
            <path d="M15 181c3 2 5 4 6 7m7-9c-1 4-1 7 0 10" fill="none" stroke="#ffaaa0" strokeLinecap="round" strokeWidth="2" />
          </g>
        </g>
        <g className="study-buddy-arm study-buddy-arm-right">
          <path d="M187 151c16 1 28 11 33 27" fill="none" stroke="#cf2339" strokeLinecap="round" strokeWidth="12" />
          <g className="study-buddy-hand study-buddy-hand-right">
            <path d="M216 172c8-4 14 1 12 8l5 3c4 3 1 9-4 8l-5-1 3 6c2 5-4 8-8 4l-4-6-2 6c-2 5-9 3-8-3l1-8c-6-7-4-14 2-17Z" fill="url(#buddy-berry)" stroke="#b51d33" strokeLinejoin="round" strokeWidth="2" />
            <path d="M225 181c-3 2-5 4-6 7m-7-9c1 4 1 7 0 10" fill="none" stroke="#ffaaa0" strokeLinecap="round" strokeWidth="2" />
          </g>
        </g>

        <g className="study-buddy-body" filter="url(#buddy-shadow)">
          <path d="M120 61C98 39 61 43 41 64 18 88 18 126 27 163c13 52 49 90 93 105 44-15 80-53 93-105 9-37 9-75-14-99-20-21-57-25-79-3Z" fill="url(#buddy-berry)" />
          <path d="M48 91c-11 25-10 60 3 88 8 19 18 33 31 44" fill="none" stroke="#ffaaa0" strokeLinecap="round" strokeOpacity=".44" strokeWidth="9" />
          <path d="M185 94c10 22 9 51 1 73" fill="none" stroke="#9e1028" strokeLinecap="round" strokeOpacity=".38" strokeWidth="7" />

          <g className="study-buddy-seeds" fill="#ffe1a3" stroke="#c92a3d" strokeWidth="2">
            <ellipse cx="70" cy="104" rx="3.2" ry="5.6" transform="rotate(22 70 104)" />
            <ellipse cx="104" cy="87" rx="3.2" ry="5.6" transform="rotate(-12 104 87)" />
            <ellipse cx="148" cy="91" rx="3.2" ry="5.6" transform="rotate(14 148 91)" />
            <ellipse cx="180" cy="111" rx="3.2" ry="5.6" transform="rotate(-18 180 111)" />
            <ellipse cx="48" cy="140" rx="3.2" ry="5.6" transform="rotate(15 48 140)" />
            <ellipse cx="79" cy="165" rx="3.2" ry="5.6" transform="rotate(-15 79 165)" />
            <ellipse cx="167" cy="164" rx="3.2" ry="5.6" transform="rotate(18 167 164)" />
            <ellipse cx="194" cy="145" rx="3.2" ry="5.6" transform="rotate(-20 194 145)" />
            <ellipse cx="61" cy="190" rx="3.2" ry="5.6" transform="rotate(-15 61 190)" />
            <ellipse cx="99" cy="215" rx="3.2" ry="5.6" transform="rotate(14 99 215)" />
            <ellipse cx="143" cy="220" rx="3.2" ry="5.6" transform="rotate(-14 143 220)" />
            <ellipse cx="179" cy="192" rx="3.2" ry="5.6" transform="rotate(18 179 192)" />
            <ellipse cx="83" cy="130" rx="2.7" ry="4.8" transform="rotate(18 83 130)" />
            <ellipse cx="157" cy="132" rx="2.7" ry="4.8" transform="rotate(-18 157 132)" />
            <ellipse cx="119" cy="237" rx="2.7" ry="4.8" />
          </g>

          <ellipse cx="75" cy="166" rx="10" ry="6" fill="#ff9a9e" opacity=".58" />
          <ellipse cx="165" cy="166" rx="10" ry="6" fill="#ff9a9e" opacity=".58" />

          <g className="study-buddy-eye study-buddy-eye-left">
            <ellipse cx="91" cy="128" rx="22" ry="25" fill="#fff5df" stroke="#b99269" strokeWidth="2" />
            <g className="study-buddy-pupil">
              <ellipse cx="96" cy="130" rx="13" ry="16" fill="url(#buddy-eye)" />
              <circle cx="100" cy="124" r="5" fill="#fff" />
              <circle cx="91" cy="136" r="2" fill="#d9f4f4" opacity=".8" />
            </g>
          </g>
          <g className="study-buddy-eye study-buddy-eye-right">
            <ellipse cx="149" cy="128" rx="22" ry="25" fill="#fff5df" stroke="#b99269" strokeWidth="2" />
            <g className="study-buddy-pupil">
              <ellipse cx="154" cy="130" rx="13" ry="16" fill="url(#buddy-eye)" />
              <circle cx="158" cy="124" r="5" fill="#fff" />
              <circle cx="149" cy="136" r="2" fill="#d9f4f4" opacity=".8" />
            </g>
          </g>
          <path d="M86 166c20 22 48 22 68 0" fill="none" stroke="#781c2b" strokeLinecap="round" strokeWidth="4" />
          <path d="M105 177c9 5 21 5 30 0" fill="none" stroke="#ff9b9d" strokeLinecap="round" strokeWidth="2" opacity=".7" />
        </g>

        <g className="study-buddy-leaves">
          <path d="M118 72c-6-20-6-35 2-48 5-8 11-14 19-16" fill="none" stroke="#32763e" strokeLinecap="round" strokeWidth="9" />
          <path d="M127 72c-9-28-29-43-56-39 16 8 23 22 27 40 9-4 19-4 29-1Z" fill="url(#buddy-leaf)" stroke="#367b3c" strokeWidth="2" />
          <path d="M125 71c8-29 30-45 60-43-18 10-28 25-33 43-9-4-18-4-27 0Z" fill="url(#buddy-leaf)" stroke="#367b3c" strokeWidth="2" />
          <path d="M122 73c-1-23-15-39-39-44 13 14 15 28 14 44 8-3 16-3 25 0Z" fill="url(#buddy-leaf)" stroke="#367b3c" strokeWidth="2" />
          <path d="M128 72c4-20 19-34 40-40-10 14-12 28-10 42-10-4-20-4-30-2Z" fill="url(#buddy-leaf)" stroke="#367b3c" strokeWidth="2" />
          <path d="M75 41c16 4 26 15 32 28m42-28c-12 9-18 19-21 31M91 36c9 10 13 20 14 32m51-35c-8 12-11 23-10 35" fill="none" stroke="#d3f48d" strokeLinecap="round" strokeOpacity=".75" strokeWidth="2" />
        </g>
      </g>
        </svg>
      </button>
    </div>
  );
}
