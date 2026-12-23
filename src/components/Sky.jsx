"use client";
import React, { useMemo } from "react";
import { useApp } from "./Providers";
export default function Sky() {
    const { theme, now } = useApp();
    const stars = useMemo(() => Array.from({ length: 90 }, (_, i) => ({
        left: (i * 37.7) % 100,
        top: (i * 23.3) % 70,
        size: 1 + ((i * 7) % 3),
        delay: (i % 12) * 0.35,
    })), []);
    const cairoHour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", hour: "2-digit", hour12: false }).format(now));
    const sunLeft = 8 + Math.min(80, Math.max(0, ((cairoHour - 6) / 12) * 80));
    return (<div className="sky-layer" aria-hidden>
      {theme === "night" ? (<>
          {stars.map((s, i) => (<span key={i} className="star" style={{
                    left: `${s.left}%`,
                    top: `${s.top}%`,
                    width: s.size,
                    height: s.size,
                    animationDelay: `${s.delay}s`,
                }}/>))}
          <span className="absolute rounded-full" style={{
                top: "7%",
                insetInlineStart: "9%",
                width: 54,
                height: 54,
                boxShadow: "14px 6px 0 0 #e8f1f8",
                transform: "rotate(-18deg)",
            }}/>
          <span className="absolute rounded-full" style={{ top: "16%", insetInlineStart: "72%", width: 14, height: 14, background: "#c7d2dc" }}/>
          <span className="absolute rounded-full" style={{ top: "26%", insetInlineStart: "84%", width: 22, height: 22, background: "#9fc6da", boxShadow: "0 0 0 5px rgba(159,198,218,.25)" }}/>
          <span className="shooting" style={{ top: "12%", insetInlineStart: "62%" }}/>
        </>) : (<>
          <span className="sun" style={{ insetInlineStart: `${sunLeft}%` }}/>
          <span className="cloud" style={{ top: "9%", insetInlineStart: "12%", width: 170, height: 42 }}/>
          <span className="cloud" style={{ top: "17%", insetInlineStart: "58%", width: 220, height: 50, animationDelay: "-22s" }}/>
          <span className="cloud" style={{ top: "5%", insetInlineStart: "78%", width: 130, height: 34, animationDelay: "-40s" }}/>
          <span className="bird" style={{ top: "14%", insetInlineStart: "30%" }}>⌒ ⌒</span>
          <span className="bird" style={{ top: "20%", insetInlineStart: "66%", animationDelay: "-18s" }}>⌒</span>
        </>)}
    </div>);
}
