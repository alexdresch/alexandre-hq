import "./globals.css";
export const metadata = { title: "Alexandre HQ", description: "A personal operating system for a job search, money and growth." };
export default function RootLayout({ children }) {
  return (<html lang="en-GB"><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" /></head><body>{children}</body></html>);
}
