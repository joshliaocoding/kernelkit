import { useState } from "react";
import { ArrowLeftRight, MousePointerClick } from "lucide-react";
export function Chip() {
  return (
    <svg viewBox="0 0 40 40" fill="#142d25" aria-hidden>
      {[7, 15, 23, 31].map((n) => (
        <g key={n}>
          <rect x={n} width="3" height="40" rx="1" />
          <rect y={n} width="40" height="3" rx="1" />
        </g>
      ))}
      <rect x="4" y="4" width="32" height="32" rx="5" />
      <rect x="6.5" y="6.5" width="27" height="27" rx="3" fill="#66e4a1" />
      <rect x="9" y="9" width="22" height="22" rx="2" />
      <path
        d="m13 15 5 5-5 5m7-1h7"
        stroke="#8bffb3"
        strokeWidth="2.7"
        fill="none"
      />
    </svg>
  );
}
const layers = ["Applications", "Kernel", "Hardware"];
const info = [
  "Programs like your shell or a text editor ask the kernel to read files and use memory.",
  "The kernel manages resources and controls access to hardware through drivers.",
  "Physical parts like the CPU, RAM and storage carry out the work.",
];
export default function Diagram() {
  const [at, select] = useState(1);
  return (
    <section className="diagram">
      <div className="flow">
        {layers.map((label, i) => (
          <div className="part" key={label}>
            {i !== 0 && (
              <div className="connector">
                <ArrowLeftRight />
              </div>
            )}
            <button aria-pressed={at === i} onClick={() => select(i)}>
              {i === 1 ? (
                <Chip />
              ) : (
                <svg
                  viewBox="0 0 44 40"
                  stroke="#192734"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  fill="none"
                  aria-hidden
                >
                  {i === 0 ? (
                    <>
                      <rect
                        x="10"
                        y="3"
                        width="31"
                        height="26"
                        rx="3"
                        fill="#92b2ef"
                      />
                      <rect
                        x="3"
                        y="10"
                        width="31"
                        height="26"
                        rx="3"
                        fill="#eff5ff"
                      />
                      <path d="M3 18h31M7 14h2m2 0h2m2 0h2M9 24h17M9 29h11" />
                      <path fill="#a7c4ff" stroke="none" d="M5 12h27v5H5z" />
                      <path d="M7 14h2m2 0h2m2 0h2" />
                    </>
                  ) : (
                    <>
                      {[17, 4].map((y) => (
                        <g key={y} transform={`translate(0 ${y})`}>
                          <path
                            d="M4 8 10 0h24l6 8v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"
                            fill="#ffdf9a"
                          />
                          <rect
                            x="4"
                            y="8"
                            width="36"
                            height="10"
                            rx="2"
                            fill="#fff2cd"
                          />
                          <path d="M9 13h3m2 0h3m13 0h5" />
                        </g>
                      ))}
                    </>
                  )}
                </svg>
              )}
              {label}
            </button>
          </div>
        ))}
      </div>
      <p aria-live="polite">
        <MousePointerClick size={17} />
        {info[at]}
      </p>
    </section>
  );
}
