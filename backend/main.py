"""
SKU Manager - Backend API
FastAPI + SQLite + Pandas
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Optional, List
import uvicorn
import sqlite3
import pandas as pd
import io
import os

# ── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(title="SKU Manager API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # em produção, troque por seu domínio
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = "sku_manager.db"
EXPORT_PATH = "exported.xlsx"

# ── Banco de Dados ────────────────────────────────────────────────────────────
def get_db():
    """Retorna conexão com o banco SQLite."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row   # permite acesso por nome de coluna
    return conn


def init_db():
    """Cria as tabelas se não existirem."""
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS products (
            id      INTEGER PRIMARY KEY AUTOINCREMENT,
            sku     TEXT    UNIQUE NOT NULL,
            name    TEXT    NOT NULL,
            price   REAL    DEFAULT 0.0,
            stock   INTEGER DEFAULT 0
        )
    """)
    conn.commit()
    conn.close()


init_db()

# ── Schemas (Pydantic) ────────────────────────────────────────────────────────
class ProductCreate(BaseModel):
    name: str
    price: float = 0.0
    stock: int = 0


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    price: Optional[float] = None
    stock: Optional[int] = None


class ProductOut(BaseModel):
    id: int
    sku: str
    name: str
    price: float
    stock: int


class ColumnSchema(BaseModel):
    columns: List[str]


# ── Helpers ───────────────────────────────────────────────────────────────────
def last_sku_number() -> int:
    """Retorna o maior número de SKU já cadastrado (0 se vazio)."""
    conn = get_db()
    row = conn.execute("SELECT sku FROM products ORDER BY id DESC LIMIT 1").fetchone()
    conn.close()
    if row is None:
        return 0
    raw = row["sku"]
    # extrai apenas os dígitos do final do SKU (ex: "SKU-007" → 7)
    digits = "".join(filter(str.isdigit, raw))
    return int(digits) if digits else 0


def generate_sku(number: int) -> str:
    """Formata o SKU com zero-padding de 4 dígitos: SKU-0001"""
    return f"SKU-{number:04d}"


# ── Rotas: Produtos ───────────────────────────────────────────────────────────
@app.get("/products", response_model=List[ProductOut])
def list_products():
    conn = get_db()
    rows = conn.execute("SELECT * FROM products ORDER BY id").fetchall()
    conn.close()
    return [dict(r) for r in rows]


@app.post("/products", response_model=ProductOut, status_code=201)
def create_product(data: ProductCreate):
    next_num = last_sku_number() + 1
    sku = generate_sku(next_num)
    conn = get_db()
    try:
        cur = conn.execute(
            "INSERT INTO products (sku, name, price, stock) VALUES (?, ?, ?, ?)",
            (sku, data.name, data.price, data.stock),
        )
        conn.commit()
        row = conn.execute("SELECT * FROM products WHERE id = ?", (cur.lastrowid,)).fetchone()
        return dict(row)
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="SKU já existe.")
    finally:
        conn.close()


@app.put("/products/{product_id}", response_model=ProductOut)
def update_product(product_id: int, data: ProductUpdate):
    conn = get_db()
    row = conn.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Produto não encontrado.")

    updated = dict(row)
    if data.name  is not None: updated["name"]  = data.name
    if data.price is not None: updated["price"] = data.price
    if data.stock is not None: updated["stock"] = data.stock

    conn.execute(
        "UPDATE products SET name=?, price=?, stock=? WHERE id=?",
        (updated["name"], updated["price"], updated["stock"], product_id),
    )
    conn.commit()
    row = conn.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
    conn.close()
    return dict(row)


@app.delete("/products/{product_id}", status_code=204)
def delete_product(product_id: int):
    conn = get_db()
    conn.execute("DELETE FROM products WHERE id = ?", (product_id,))
    conn.commit()
    conn.close()


# ── Rotas: Import / Export ────────────────────────────────────────────────────
@app.post("/import")
async def import_spreadsheet(file: UploadFile = File(...)):
    """
    Recebe um .xlsx, lê os produtos existentes e continua a numeração SKU
    a partir do maior código já cadastrado no banco.
    """
    if not file.filename.endswith(".xlsx"):
        raise HTTPException(status_code=400, detail="Envie um arquivo .xlsx")

    contents = await file.read()
    df = pd.read_excel(io.BytesIO(contents))

    # Normaliza nomes de colunas para lowercase sem espaços
    df.columns = df.columns.str.strip().str.lower()

    required = {"name"}
    if not required.issubset(set(df.columns)):
        raise HTTPException(
            status_code=422,
            detail=f"A planilha precisa ter pelo menos a coluna: {required}"
        )

    conn = get_db()
    imported = 0
    skipped  = 0

    for _, row_data in df.iterrows():
        name  = str(row_data.get("name", "")).strip()
        price = float(row_data.get("price", 0) or 0)
        stock = int(row_data.get("stock", 0) or 0)

        if not name:
            skipped += 1
            continue

        next_num = last_sku_number() + 1
        sku = generate_sku(next_num)

        try:
            conn.execute(
                "INSERT INTO products (sku, name, price, stock) VALUES (?, ?, ?, ?)",
                (sku, name, price, stock),
            )
            conn.commit()
            imported += 1
        except sqlite3.IntegrityError:
            skipped += 1

    conn.close()
    return {"imported": imported, "skipped": skipped}


@app.get("/export")
def export_spreadsheet():
    """Gera e retorna o .xlsx com todos os produtos cadastrados."""
    conn = get_db()
    rows = conn.execute("SELECT sku, name, price, stock FROM products ORDER BY id").fetchall()
    conn.close()

    df = pd.DataFrame([dict(r) for r in rows], columns=["sku", "name", "price", "stock"])
    df.columns = ["SKU", "Nome", "Preço", "Estoque"]
    df.to_excel(EXPORT_PATH, index=False)

    return FileResponse(
        EXPORT_PATH,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        filename="produtos_exportados.xlsx",
    )


# ── Rota: Criar planilha do zero ──────────────────────────────────────────────
@app.post("/create-blank")
def create_blank_spreadsheet(schema: ColumnSchema):
    """
    Recebe uma lista de colunas e gera um .xlsx vazio com esses cabeçalhos.
    A coluna SKU é sempre inserida como primeira coluna.
    """
    cols = ["SKU"] + [c for c in schema.columns if c.upper() != "SKU"]
    df = pd.DataFrame(columns=cols)
    df.to_excel(EXPORT_PATH, index=False)

    return FileResponse(
        EXPORT_PATH,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        filename="planilha_nova.xlsx",
    )


# ── Inicialização ─────────────────────────────────────────────────────────────
if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
