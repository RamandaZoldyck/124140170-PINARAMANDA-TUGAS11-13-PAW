from fastapi import Depends, FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session, joinedload

import models
import schemas
from database import get_db

app = FastAPI(title="API Rak Buku Pribadi")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _format_item(item: models.Item) -> schemas.ItemOut:
    return schemas.ItemOut(
        id=item.id,
        judul=item.judul,
        kategori=item.kategori.nama,
        kategori_id=item.kategori_id,
        penulis=item.penulis,
        tahunTerbit=item.tahun_terbit,
        status=item.status,
    )


def _ambil_atau_buat_kategori(db: Session, nama_kategori: str) -> models.Kategori:
    nama_bersih = nama_kategori.strip()
    kategori = (
        db.query(models.Kategori)
        .filter(models.Kategori.nama.ilike(nama_bersih))
        .first()
    )
    if kategori:
        return kategori

    kategori_baru = models.Kategori(nama=nama_bersih)
    db.add(kategori_baru)
    db.flush()
    return kategori_baru


@app.get("/")
def root():
    return {"pesan": "API Rak Buku Pribadi aktif"}


@app.get("/kategori", response_model=list[schemas.KategoriOut])
def daftar_kategori(db: Session = Depends(get_db)):
    return db.query(models.Kategori).order_by(models.Kategori.id.asc()).all()


@app.post(
    "/kategori",
    response_model=schemas.KategoriOut,
    status_code=status.HTTP_201_CREATED,
)
def tambah_kategori(payload: schemas.KategoriCreate, db: Session = Depends(get_db)):
    nama_bersih = payload.nama.strip()
    sudah_ada = (
        db.query(models.Kategori)
        .filter(models.Kategori.nama.ilike(nama_bersih))
        .first()
    )
    if sudah_ada:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Kategori sudah ada.",
        )

    kategori = models.Kategori(nama=nama_bersih)
    db.add(kategori)
    db.commit()
    db.refresh(kategori)
    return kategori


@app.get("/items", response_model=list[schemas.ItemOut])
def daftar_item(db: Session = Depends(get_db)):
    items = (
        db.query(models.Item)
        .options(joinedload(models.Item.kategori))
        .order_by(models.Item.id.asc())
        .all()
    )
    return [_format_item(item) for item in items]


@app.get("/items/{item_id}", response_model=schemas.ItemOut)
def detail_item(item_id: int, db: Session = Depends(get_db)):
    item = (
        db.query(models.Item)
        .options(joinedload(models.Item.kategori))
        .filter(models.Item.id == item_id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Buku tidak ditemukan.")
    return _format_item(item)


@app.post(
    "/items",
    response_model=schemas.ItemOut,
    status_code=status.HTTP_201_CREATED,
)
def tambah_item(payload: schemas.ItemCreate, db: Session = Depends(get_db)):
    kategori = _ambil_atau_buat_kategori(db, payload.kategori)
    item = models.Item(
        judul=payload.judul.strip(),
        penulis=payload.penulis.strip(),
        tahun_terbit=payload.tahunTerbit,
        status=payload.status,
        kategori_id=kategori.id,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return _format_item(item)


@app.put("/items/{item_id}", response_model=schemas.ItemOut)
def ubah_item(item_id: int, payload: schemas.ItemUpdate, db: Session = Depends(get_db)):
    item = db.query(models.Item).filter(models.Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Buku tidak ditemukan.")

    kategori = _ambil_atau_buat_kategori(db, payload.kategori)
    item.judul = payload.judul.strip()
    item.penulis = payload.penulis.strip()
    item.tahun_terbit = payload.tahunTerbit
    item.status = payload.status
    item.kategori_id = kategori.id

    db.commit()
    db.refresh(item)
    return _format_item(item)


@app.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def hapus_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(models.Item).filter(models.Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Buku tidak ditemukan.")

    db.delete(item)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
