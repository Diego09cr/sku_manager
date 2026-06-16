# 📦 SKU Manager

Aplicação web para gerenciar produtos com geração automática de código SKU.

---

## 🗂️ Estrutura do projeto

```
sku-manager/
├── backend/                  ← API REST (Python + FastAPI)
│   ├── main.py               ← Toda a lógica da API
│   ├── requirements.txt      ← Dependências Python
│   └── Dockerfile
├── frontend/                 ← Interface (React + Vite)
│   ├── src/
│   │   ├── App.jsx           ← Componente raiz
│   │   ├── index.css         ← Estilos globais
│   │   └── components/
│   │       ├── ProductTable.jsx    ← Tabela de produtos
│   │       ├── ProductModal.jsx    ← Modal criar/editar
│   │       ├── ImportPanel.jsx     ← Upload de planilha
│   │       └── BlankSheetModal.jsx ← Criar planilha do zero
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yml        ← Orquestra tudo junto
```

---

## 🚀 Como rodar

### Opção 1 — Docker (recomendado)

Precisa ter [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado.

```bash
# 1. Entre na pasta do projeto
cd sku-manager

# 2. Sobe tudo com um comando
docker compose up --build

# ✓ Frontend: http://localhost
# ✓ API docs: http://localhost:8000/docs
```

Para parar:
```bash
docker compose down
```

---

### Opção 2 — Rodar local (sem Docker)

**Backend:**
```bash
cd backend
python -m venv .venv          # cria ambiente virtual
source .venv/bin/activate     # Linux/Mac
# ou: .venv\Scripts\activate  # Windows

pip install -r requirements.txt
python main.py
# → API rodando em http://localhost:8000
```

**Frontend (outro terminal):**
```bash
cd frontend
npm install
npm run dev
# → Frontend em http://localhost:5173
```

---

## 📖 Como usar

### Importar planilha existente
1. Prepare um `.xlsx` com pelo menos a coluna `name`
2. Arraste o arquivo para o painel de upload
3. O sistema detecta o último SKU e continua a numeração automaticamente

**Formato esperado da planilha:**
| name        | price | stock |
|-------------|-------|-------|
| Camiseta M  | 59.90 | 10    |
| Calça Jeans | 129.9 | 5     |

### Criar produto manualmente
- Clique em **+ Novo Produto** no canto superior direito
- Preencha nome, preço e estoque
- O SKU é gerado automaticamente (ex: `SKU-0001`)

### Editar produto
- Na tabela, clique no ícone ✏️ na linha do produto
- Altere os campos desejados e salve

### Exportar planilha
- Clique em **⬇ Exportar XLSX** para baixar todos os produtos

### Criar planilha do zero
- Clique em **✨ Planilha do Zero**
- Defina as colunas que desejar (SKU é sempre incluído)
- Baixe o arquivo e preencha manualmente

---

## 🔌 Endpoints da API

Acesse a documentação interativa em: `http://localhost:8000/docs`

| Método | Rota             | Descrição                        |
|--------|------------------|----------------------------------|
| GET    | /products        | Lista todos os produtos          |
| POST   | /products        | Cria novo produto (SKU automático)|
| PUT    | /products/{id}   | Atualiza produto por ID          |
| DELETE | /products/{id}   | Remove produto por ID            |
| POST   | /import          | Importa planilha .xlsx           |
| GET    | /export          | Exporta planilha .xlsx           |
| POST   | /create-blank    | Gera planilha em branco          |

---

## 🧠 Conceitos aprendidos neste projeto

| Conceito           | Onde aparece                          |
|--------------------|---------------------------------------|
| REST API           | `backend/main.py` — rotas HTTP        |
| Pydantic           | Schemas de validação (BaseModel)      |
| SQLite             | Banco de dados leve, sem instalação   |
| Pandas + OpenPyXL  | Leitura e escrita de planilhas .xlsx  |
| React Hooks        | useState, useEffect nos componentes   |
| Fetch API          | Chamadas HTTP no frontend             |
| Docker multi-stage | Dockerfile do frontend (build + nginx)|
| Docker Compose     | Orquestração de múltiplos serviços    |

---

## 🛠️ Próximos passos sugeridos

- [ ] Adicionar autenticação (JWT)
- [ ] Paginação na tabela de produtos
- [ ] Filtro/busca por nome ou SKU
- [ ] Suporte a múltiplas categorias
- [ ] Deploy na nuvem (Railway, Render, Fly.io)
