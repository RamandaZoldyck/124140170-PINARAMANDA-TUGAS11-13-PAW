// TODO 1.2: tampilkan 3 + (A mod 3) KartuMatkul dengan map dan key
// TODO 2: tombol Ambil mata kuliah, total SKS di atas, batas 20 + B SKS (butuh "use client")
// TODO 3: ganti array tetap dengan data dari /matkul.json (useEffect, teks memuat, pesan gagal)
"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

export default function Beranda() {

  const [matkul, setMatkul] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
  async function ambilMatkul() {
    try {
      const response = await fetch("http://localhost:8000/matkul");

      if (!response.ok) {
        throw new Error("Gagal mengambil data");
      }

      const data = await response.json();
      setMatkul(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  ambilMatkul();
}, []);

  return (
    <main>
      <h1>Mata kuliah</h1>

      {loading && <p>Memuat data...</p>}
      {error && <p>{error}</p>}

      {matkul.map((item) => (
        <KartuMatkul
          key={item.kode}
          kode={item.kode}
          nama={item.nama}
          sks={item.sks}
        />
      ))}
    </main>
  );
}
