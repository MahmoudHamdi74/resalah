export default function manifest() {
    return {
        name: "رسالة",
        short_name: "رسالة",
        description: "قرآن وسُنّة وأذكار من مصادر موثّقة، مع مواقيت الصلاة وإشعارات يومية",
        lang: "ar",
        dir: "rtl",
        start_url: "/",
        display: "standalone",
        background_color: "#0B1F3A",
        theme_color: "#0B1F3A",
        icons: [
            { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
            { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
            { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
    };
}
