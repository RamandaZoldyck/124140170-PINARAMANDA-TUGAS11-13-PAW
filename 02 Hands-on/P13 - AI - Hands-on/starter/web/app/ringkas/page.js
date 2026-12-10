
"use client";

import { useRef, useState } from "react";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [hasil, setHasil] = useState("");
  const [kategori, setKategori] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState("");

  const controllerRef = useRef(null);

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  async function handleRingkas(e) {
    e.preventDefault();

    if (teks.trim().length < 50 || teks.length > 4000) {
      setGalat("Teks harus berisi 50 sampai 4000 karakter.");
      return;
    }

    const controller = new AbortController();
    controllerRef.current = controller;

    setMemuat(true);
    setGalat("");
    setHasil("");
    setKategori("");

    try {
      const response = await fetch(`${API_URL}/ringkas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 502) {
          throw new Error("Gagal mendapatkan hasil dari AI. Silakan coba lagi.");
        }

        throw new Error(data.detail || "Terjadi kesalahan saat memproses teks.");
      }

      setHasil(data.poin.join("\n"));
      setKategori(data.kategori);
    } catch (error) {
      if (error.name === "AbortError") {
        setGalat("Permintaan berhasil dibatalkan.");
      } else {
        setGalat(error.message || "Gagal menghubungi server. Periksa koneksi.");
      }
    } finally {
      controllerRef.current = null;
      setMemuat(false);
    }
  }

  function handleBatal() {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
  }

  return (
    <main style={{ maxWidth: "700px", margin: "40px auto", padding: "20px" }}>
      <h1>Ringkas Pengumuman</h1>

      <form onSubmit={handleRingkas}>
        <label htmlFor="teks">
          Masukkan teks pengumuman:
        </label>

        <textarea
          id="teks"
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Masukkan teks minimal 50 karakter..."
          minLength={50}
          maxLength={4000}
          rows={8}
          disabled={memuat}
          style={{ width: "100%", padding: "10px", marginTop: "10px" }}
        />

        <p>{teks.length}/4000 karakter</p>

        <button type="submit" disabled={memuat}>
          {memuat ? "Sedang Memproses..." : "Ringkas"}
        </button>

        {memuat && (
          <div style={{ marginTop: "15px" }}>
            <p role="status">
                AI sedang memproses teks. Perkiraan waktu: 5–15 detik.
            </p>

            <button type="button" onClick={handleBatal}>
              Batalkan
            </button>
          </div>
        )}
      </form>

      {galat && (
        <p role="alert" style={{ color: "red", marginTop: "15px" }}>
          {galat}
        </p>
      )}

      {hasil && (
        <section style={{ marginTop: "25px" }}>
          <h2>Hasil Ringkasan</h2>

          <p>
            <strong>Dibuat AI</strong>
          </p>

          <p>Kategori: {kategori}</p>

          <label htmlFor="hasil">
            Hasil ringkasan (dapat diedit):
          </label>

          <textarea
            id="hasil"
            value={hasil}
            onChange={(e) => setHasil(e.target.value)}
            rows={6}
            style={{ width: "100%", padding: "10px", marginTop: "10px" }}
          />
        </section>
      )}
    </main>
  );
}
