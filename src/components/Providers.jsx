"use client";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { cairoToday, isNight } from "@/lib/prayer";
const Ctx = createContext(null);
export function useApp() {
    const v = useContext(Ctx);
    if (!v)
        throw new Error("useApp outside provider");
    return v;
}
export default function Providers({ children }) {
    const [city, setCityState] = useState("cairo");
    const [times, setTimes] = useState(null);
    const [themeMode, setThemeModeState] = useState("auto");
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const c = localStorage.getItem("resalah-city");
        if (c)
            setCityState(c);
        const t = localStorage.getItem("resalah-theme-mode");
        if (t === "day" || t === "night" || t === "auto")
            setThemeModeState(t);
        if ("serviceWorker" in navigator) {
            navigator.serviceWorker.register("/sw.js").catch(() => undefined);
        }
    }, []);
    useEffect(() => {
        const id = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(id);
    }, []);
    useEffect(() => {
        let cancelled = false;
        const today = cairoToday();
        const cacheKey = `resalah-times-${city}-${today}`;
        try {
            const cached = localStorage.getItem(cacheKey);
            if (cached)
                setTimes(JSON.parse(cached));
        }
        catch { }
        fetch(`/api/prayer-times?city=${encodeURIComponent(city)}`)
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
            .then((data) => {
            if (cancelled)
                return;
            setTimes(data);
            try {
                localStorage.setItem(cacheKey, JSON.stringify(data));
            }
            catch { }
        })
            .catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, [city, now.getDate()]);
    const theme = themeMode === "auto" ? (isNight(times, now) ? "night" : "day") : themeMode;
    useEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme]);
    const value = useMemo(() => ({
        city,
        setCity: (c) => {
            setCityState(c);
            localStorage.setItem("resalah-city", c);
        },
        times,
        themeMode,
        setThemeMode: (m) => {
            setThemeModeState(m);
            localStorage.setItem("resalah-theme-mode", m);
        },
        theme,
        now,
    }), [city, times, themeMode, theme, now]);
    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
