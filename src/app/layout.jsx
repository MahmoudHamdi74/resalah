import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "@fontsource/amiri/400.css";
import "@fontsource/amiri/700.css";
import "./globals.css";
import Providers from "@/components/Providers";
import Shell from "@/components/Shell";
export const metadata = {
    title: "رسالة — قرآن وسُنّة وأذكار من مصادر موثّقة",
    description: "موقع ديني يجمع القرآن الكريم والسنن والأحاديث والأذكار والأدعية من مصادر موثّقة معلنة، مع مواقيت الصلاة بتوقيت مصر وإشعارات يومية.",
    icons: {
        icon: [
            { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
            { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
        apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "رسالة" },
};
export const viewport = {
    themeColor: "#0B1F3A",
    width: "device-width",
    initialScale: 1,
};
export default function RootLayout({ children }) {
    return (<html lang="ar" dir="rtl" data-theme="night" suppressHydrationWarning>
      <body>
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>);
}
