import { Inter } from "next/font/google";
import "./globals.css";
import ConditionalFooter from "@/components/layout/ConditionalFooter";
import ConditionalNavbar from "@/components/layout/ConditionalNavbar";
import Toaster from "@/components/common/Toaster";
import SocketProvider from "@/components/providers/SocketProvider";
import { Suspense } from "react";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "JobNexa | Find Your Dream Job",
    template: "%s | JobNexa",
  },
  description:
    "Discover your next career opportunity with JobNexa. Search jobs, connect with recruiters and build your career.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body
        className="min-h-full flex flex-col font-sans"
        suppressHydrationWarning
      >
        <SocketProvider>
          <Suspense fallback={null}>
            <ConditionalNavbar />
          </Suspense>

          {children}

          <Suspense fallback={null}>
            <ConditionalFooter />
          </Suspense>

          <Toaster />
        </SocketProvider>
      </body>
    </html>
  );
}
