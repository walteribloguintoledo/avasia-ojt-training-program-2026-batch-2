import { Geist, Geist_Mono } from "next/font/google";
// import 'boostrap/dist/css/bootstrap.min.css';
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Day 6 - Next.js and NestJS Integration Example",
  description: "This is a simple example of integrating a Next.js frontend with a NestJS backend. The frontend fetches data from the backend and displays it on the page.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
