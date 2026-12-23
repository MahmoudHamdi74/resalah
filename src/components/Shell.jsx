"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useApp } from "./Providers";
import Sky from "./Sky";
import { PRAYER_NAMES, countdownText, nextPrayer } from "@/lib/prayer";
const NAV = [
    { href: "/", label: "اليوم", icon: "☀" },
    { href: "/quran", label: "القرآن", icon: "▦" },
    { href: "/sunnah", label: "السنن", icon: "✦" },
    { href: "/hadith", label: "الأحاديث", icon: "❝" },
    { href: "/azkar", label: "الأذكار والأدعية", icon: "◉" },
    { href: "/sources", label: "مصادرنا", icon: "✓" },
    { href: "/notifications", label: "الإشعارات", icon: "♪" },
];
function ThemeToggle() {
    const { themeMode, setThemeMode } = useApp();
    const next = themeMode === "auto" ? "day" : themeMode === "day" ? "night" : "auto";
    const label = themeMode === "auto" ? "تلقائي" : themeMode === "day" ? "نهار" : "ليل";
    return (<button onClick={() => setThemeMode(next)} className="chip" aria-label="تبديل مظهر الليل والنهار" title="المظهر: تلقائي / نهار / ليل">
      {themeMode === "night" ? "☾" : themeMode === "day" ? "☀" : "◐"} {label}
    </button>);
}
function NextPrayerPill() {
    const { times, now } = useApp();
    if (!times)
        return <span className="chip muted">مواقيت الصلاة…</span>;
    const next = nextPrayer(times, now);
    return (<Link href="/" className="chip font-semibold" style={{ background: "var(--accent-soft)" }}>
      {PRAYER_NAMES[next.key]} بعد {countdownText(next.at, now)}
    </Link>);
}
export default function Shell({ children }) {
    const pathname = usePathname();
    const { times, now } = useApp();
    const next = times ? nextPrayer(times, now) : null;
    const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
    return (<div className="min-h-screen">
      <Sky />
      {/* Desktop sidebar (RTL: right side) */}
      <aside className="fixed inset-y-0 right-0 z-40 hidden w-72 flex-col gap-2 border-l p-5 lg:flex" style={{ background: "var(--nav)", borderColor: "var(--border)", backdropFilter: "blur(10px)" }}>
        <Link href="/" className="mb-2 flex justify-center" aria-label="رسالة — الرئيسية">
          <Image src="/logo.png" alt="رسالة" width={150} height={150} className="rounded-3xl" priority/>
        </Link>
        <nav className="flex flex-col gap-1">
          {NAV.map((item) => (<Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-xl px-4 py-3 text-[1.05rem] font-medium transition" style={isActive(item.href)
                ? { background: "var(--accent-soft)", color: "var(--accent)" }
                : { color: "var(--text)" }}>
              <span aria-hidden className="w-6 text-center">{item.icon}</span>
              {item.label}
            </Link>))}
        </nav>
        <div className="mt-auto flex flex-col gap-3">
          {next && times && (<Link href="/" className="card block p-4 text-center">
              <div className="muted text-sm">الصلاة القادمة</div>
              <div className="mt-1 text-2xl font-bold">{PRAYER_NAMES[next.key]}</div>
              <div className="accent mt-1 text-xl font-semibold tabular-nums" dir="ltr">
                {countdownText(next.at, now)}
              </div>
              <div className="muted mt-1 text-xs">{times.cityName} — بتوقيت القاهرة</div>
            </Link>)}
          <ThemeToggle />
        </div>
      </aside>

      {/* Mobile / tablet top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b px-4 py-2 lg:hidden" style={{ background: "var(--nav)", borderColor: "var(--border)", backdropFilter: "blur(10px)" }}>
        <Link href="/" aria-label="رسالة — الرئيسية">
          <Image src="/logo.png" alt="رسالة" width={52} height={52} className="rounded-xl" priority/>
        </Link>
        <NextPrayerPill />
        <ThemeToggle />
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-6 lg:mr-72 lg:px-8 lg:pb-12">{children}</main>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-7 border-t lg:hidden" style={{ background: "var(--nav)", borderColor: "var(--border)", backdropFilter: "blur(10px)" }} aria-label="التنقل الرئيسي">
        {NAV.map((item) => (<Link key={item.href} href={item.href} className="flex flex-col items-center gap-0.5 px-1 py-2.5 text-[0.68rem] font-medium" style={{ color: isActive(item.href) ? "var(--accent)" : "var(--muted)" }}>
            <span aria-hidden className="text-lg leading-none">{item.icon}</span>
            <span className="whitespace-nowrap">{item.label.replace(" والأدعية", "")}</span>
          </Link>))}
      </nav>
    </div>);
}
