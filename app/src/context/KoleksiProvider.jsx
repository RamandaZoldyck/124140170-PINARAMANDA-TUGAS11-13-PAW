import { useEffect, useState } from 'react'
import { KoleksiContext } from './KoleksiContext.js'

const API_URL = 'http://localhost:8000'

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function muat() {
      try {
        const res = await fetch(`${API_URL}/items`)
        if (!res.ok) throw new Error(`Gagal memuat data (status ${res.status})`)
        setItems(await res.json())
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    muat()
  }, [])

  const tambah = async (item) => {
    setError(null)
    try {
      const res = await fetch(`${API_URL}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          judul: item.judul,
          kategori: item.kategori,
          penulis: item.penulis,
          tahunTerbit: Number(item.tahunTerbit),
          status: item.status || 'Ingin Dibeli',
        }),
      })
      if (!res.ok) throw new Error(`Gagal menambah data (status ${res.status})`)
      const baru = await res.json()
      setItems((lama) => [...lama, baru])
      return baru
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const ubah = async (id, item) => {
    setError(null)
    try {
      const res = await fetch(`${API_URL}/items/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          judul: item.judul,
          kategori: item.kategori,
          penulis: item.penulis,
          tahunTerbit: Number(item.tahunTerbit),
          status: item.status || 'Ingin Dibeli',
        }),
      })
      if (!res.ok) throw new Error(`Gagal mengubah data (status ${res.status})`)
      const diperbarui = await res.json()
      setItems((lama) =>
        lama.map((x) => (String(x.id) === String(id) ? diperbarui : x)),
      )
      return diperbarui
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  const hapus = async (id) => {
    setError(null)
    try {
      const res = await fetch(`${API_URL}/items/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`Gagal menghapus data (status ${res.status})`)
      setItems((lama) => lama.filter((item) => String(item.id) !== String(id)))
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  return (
    <KoleksiContext.Provider value={{ items, loading, error, tambah, ubah, hapus }}>
      {children}
    </KoleksiContext.Provider>
  )
}