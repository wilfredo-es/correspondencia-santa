import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "La Correspondencia de Santa | Polo Norte",
  description:
    "Envía tu carta navideña al Polo Norte y recibe una postal personalizada de Santa Claus.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased selection:bg-[#9b1c24]/15 selection:text-[#7a141b]">
        {children}
      </body>
    </html>
  );
}
