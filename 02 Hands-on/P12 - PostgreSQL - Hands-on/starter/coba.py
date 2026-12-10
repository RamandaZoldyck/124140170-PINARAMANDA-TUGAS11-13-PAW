from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    stmt = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    daftar_matkul = db.scalars(stmt).all()
    for mk in daftar_matkul:
        print(f"{mk.id}. [{mk.kode}] {mk.nama} ({mk.sks} SKS)")

