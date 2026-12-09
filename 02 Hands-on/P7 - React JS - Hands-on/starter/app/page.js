
"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    kode: "",
    nama: "",
    sks: 3,
  });

  const [errors, setErrors] = useState({});
  const [pesan, setPesan] = useState("");

  // Mengambil data mata kuliah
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

  useEffect(() => {
    ambilMatkul();
  }, []);

  // Mengubah isi input
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    setErrors({
      ...errors,
      [name]: "",
    });
  }

  // Mengirim data ke FastAPI
  async function handleSubmit(e) {
    e.preventDefault();

    setErrors({});
    setPesan("");

    try {
      const response = await fetch("http://localhost:8000/matkul", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          sks: Number(formData.sks),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 422) {
          const fieldErrors = {};

          result.detail.forEach((item) => {
            const field = item.loc[item.loc.length - 1];
            fieldErrors[field] = item.msg;
          });

          setErrors(fieldErrors);
        } else {
          setPesan(
            typeof result.detail === "string"
              ? result.detail
              : "Gagal menambahkan mata kuliah"
          );
        }

        return;
      }

      setPesan("Mata kuliah berhasil ditambahkan!");

      setFormData({
        kode: "",
        nama: "",
        sks: 3,
      });

      await ambilMatkul();
    } catch (err) {
      setPesan("Tidak dapat terhubung ke server");
    }
  }

  return (
    <main>
      <h1>Mata Kuliah</h1>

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

      <hr />

      <h2>Tambah Mata Kuliah</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label>Kode Mata Kuliah</label>
          <br />
          <input
            type="text"
            name="kode"
            value={formData.kode}
            onChange={handleChange}
          />
          {errors.kode && (
            <p style={{ color: "red" }}>{errors.kode}</p>
          )}
        </div>

        <div>
          <label>Nama Mata Kuliah</label>
          <br />
          <input
            type="text"
            name="nama"
            value={formData.nama}
            onChange={handleChange}
          />
          {errors.nama && (
            <p style={{ color: "red" }}>{errors.nama}</p>
          )}
        </div>

        <div>
          <label>SKS</label>
          <br />
          <input
            type="number"
            name="sks"
            value={formData.sks}
            onChange={handleChange}
          />
          {errors.sks && (
            <p style={{ color: "red" }}>{errors.sks}</p>
          )}
        </div>

        <br />
        <button type="submit">Tambah Mata Kuliah</button>

        {pesan && <p>{pesan}</p>}
      </form>
    </main>
  );
}
