import { Html, Head, Main, NextScript } from "next/document";

// Die App ist auf Englisch festgelegt (siehe hooks/useTranslation.ts). Die
// Dokumentsprache setzt zugleich das Format der nativen Datumsfelder
// (<input type="date">): en-GB zeigt Tag/Monat/Jahr statt des deutschen
// "31.12.2025" und passt damit zum Rest der Oberfläche.
export default function Document() {
  return (
    <Html lang="en-GB">
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
