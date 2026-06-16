import { useState, useEffect } from "react";
import ProductTable from "./components/ProductTable";
import ProductModal from "./components/ProductModal";
import ImportPanel from "./components/ImportPanel";
import BlankSheetModal from "./components/BlankSheetModal";
import "./index.css";

const API = "http://localhost:8000";

export default function App() {
  const [products, setProducts]         = useState([]);
  const [editTarget, setEditTarget]     = useState(null);   // produto sendo editado
  const [showCreate, setShowCreate]     = useState(false);
  const [showBlank, setShowBlank]       = useState(false);
  const [toast, setToast]               = useState(null);

  // ── Busca produtos ──────────────────────────────────────────────────────────
  const fetchProducts = async () => {
    try {
      const res  = await fetch(`${API}/products`);
      const data = await res.json();
      setProducts(data);
    } catch {
      showToast("Erro ao conectar com o servidor.", "error");
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  // ── Toast helper ────────────────────────────────────────────────────────────
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Salvar (criar ou editar) ────────────────────────────────────────────────
  const handleSave = async (formData, id) => {
    const url    = id ? `${API}/products/${id}` : `${API}/products`;
    const method = id ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (res.ok) {
      showToast(id ? "Produto atualizado!" : "Produto criado!");
      fetchProducts();
      setEditTarget(null);
      setShowCreate(false);
    } else {
      const err = await res.json();
      showToast(err.detail || "Erro ao salvar.", "error");
    }
  };

  // ── Deletar ─────────────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!confirm("Deseja excluir este produto?")) return;
    await fetch(`${API}/products/${id}`, { method: "DELETE" });
    showToast("Produto excluído.");
    fetchProducts();
  };

  // ── Exportar ────────────────────────────────────────────────────────────────
  const handleExport = () => {
    window.open(`${API}/export`, "_blank");
  };

  return (
    <div className="app-shell">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-brand">
          <span className="brand-icon">📦</span>
          <h1>SKU Manager</h1>
        </div>
        <div className="header-actions">
          <button className="btn btn-ghost" onClick={() => setShowBlank(true)}>
            ✨ Planilha do Zero
          </button>
          <button className="btn btn-secondary" onClick={handleExport}>
            ⬇ Exportar XLSX
          </button>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            + Novo Produto
          </button>
        </div>
      </header>

      {/* ── Corpo ── */}
      <main className="app-body">
        <ImportPanel onImport={fetchProducts} showToast={showToast} api={API} />

        <section className="table-section">
          <h2 className="section-title">
            Produtos cadastrados
            <span className="badge">{products.length}</span>
          </h2>
          <ProductTable
            products={products}
            onEdit={setEditTarget}
            onDelete={handleDelete}
          />
        </section>
      </main>

      {/* ── Modais ── */}
      {(showCreate || editTarget) && (
        <ProductModal
          product={editTarget}
          onSave={handleSave}
          onClose={() => { setEditTarget(null); setShowCreate(false); }}
        />
      )}

      {showBlank && (
        <BlankSheetModal
          onClose={() => setShowBlank(false)}
          showToast={showToast}
          api={API}
        />
      )}

      {/* ── Toast ── */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === "success" ? "✓" : "✕"} {toast.msg}
        </div>
      )}
    </div>
  );
}
