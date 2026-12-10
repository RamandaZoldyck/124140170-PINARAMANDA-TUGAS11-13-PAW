from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

StatusBuku = Literal["Ingin Dibeli", "Dimiliki", "Sedang Dibaca"]


class KategoriCreate(BaseModel):
    nama: str = Field(..., min_length=1, max_length=50)


class KategoriOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nama: str


class ItemBase(BaseModel):
    judul: str = Field(..., min_length=3, max_length=150)
    kategori: str = Field(..., min_length=1, max_length=50)
    penulis: str = Field(..., min_length=1, max_length=100)
    tahunTerbit: int = Field(..., ge=1900, le=2100)
    status: StatusBuku


class ItemCreate(ItemBase):
    pass


class ItemUpdate(ItemBase):
    pass


class ItemOut(BaseModel):
    id: int
    judul: str
    kategori: str
    kategori_id: int
    penulis: str
    tahunTerbit: int
    status: str
