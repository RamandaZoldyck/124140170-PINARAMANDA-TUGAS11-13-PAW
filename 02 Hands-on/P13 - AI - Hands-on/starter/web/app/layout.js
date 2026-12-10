export const metadata = {
  title: "Ringkas Pengumuman",
  description: "Aplikasi peringkas pengumuman menggunakan AI",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}