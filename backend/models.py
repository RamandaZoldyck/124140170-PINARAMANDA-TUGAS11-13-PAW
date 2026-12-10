from sqlalchemy import CheckConstraint, Column, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from database import Base


class Kategori(Base):
    __tablename__ = "kategori"

    id = Column(Integer, primary_key=True, index=True)
    nama = Column(String(50), unique=True, nullable=False)

    items = relationship("Item", back_populates="kategori")


class Item(Base):
    __tablename__ = "item"
    __table_args__ = (
        CheckConstraint("char_length(judul) >= 3", name="ck_item_judul_min_length"),
        CheckConstraint("tahun_terbit BETWEEN 1900 AND 2100", name="ck_item_tahun_terbit_range"),
        CheckConstraint(
            "status IN ('Ingin Dibeli', 'Dimiliki', 'Sedang Dibaca')",
            name="ck_item_status_valid",
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    judul = Column(String(150), nullable=False)
    penulis = Column(String(100), nullable=False)
    tahun_terbit = Column(Integer, nullable=False)
    status = Column(String(30), nullable=False)
    kategori_id = Column(Integer, ForeignKey("kategori.id", ondelete="RESTRICT"), nullable=False)

    kategori = relationship("Kategori", back_populates="items")
