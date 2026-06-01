import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { APP_TITLE, UNIVERSE_BRAND } from "@/constants/project";
import "./globals.css";

export const metadata: Metadata = {
  title: APP_TITLE,
  description: `Digital trading card platform for the ${UNIVERSE_BRAND} Universe — collect, open packs, and fill your binder.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Header />
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
