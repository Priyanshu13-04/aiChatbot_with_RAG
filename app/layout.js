import "./globals.css";

export const metadata = {
  title: "PDF RAG Assistant",
  description: "Ask questions about your PDF documents using AI.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
