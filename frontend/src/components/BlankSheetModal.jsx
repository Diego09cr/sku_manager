import { useState } from "react";

const DEFAULT_COLS = ["name", "price", "stock"];

export default function BlankSheetModal({ onClose, showToast, api }) {
  const [columns, setColumns] = useState([...DEFAULT_COLS]);
  const [newCol,  setNewCol]  = useState("");
  const [loading, setLoading] = useState(false);

  const addColumn = () => {
    const col = newCol.trim().toLowerCase().replace(/\s+/g, "_");
    if (!col) return;
    if (columns.includes(col)) { showToast("Coluna já existe.", "error"); return; }
    setColumns([...columns, col]);
    setNewCol("");
  };

  const removeColumn = (col) => {
    setColumns(columns.filter((c) => c !== col));
  };

  const handleGenerate = async () => {
    if (columns.length === 0) {
      showToast("Adicione pelo menos uma coluna.", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${api}/create-blank`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ columns }),
      });
      if (res.ok) {
        // Faz download direto
        const blob = await res.blob();
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement("a");
        a.href     = url;
        a.download = "planilha_nova.xlsx";
        a.click();
        showToast("Planilha gerada!");
        onClose();
      } else {
        const err = await res.json();
        showToast(err.detail || "Erro.", "error");
      }
    } catch {
      showToast("Erro de conexão.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>✨ Planilha do Zero</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="blank-body">
          <p className="import-hint">
            A coluna <strong>SKU</strong> é gerada automaticamente. Defina as demais colunas abaixo:
          </p>

          {/* Lista de colunas */}
          <div className="col-list">
            <div className="col-chip sku-fixed">
              <span>SKU</span>
              <span className="chip-lock">🔒</span>
            </div>
            {columns.map((col) => (
              <div className="col-chip" key={col}>
                <span>{col}</span>
                <button onClick={() => removeColumn(col)} title="Remover">✕</button>
              </div>
            ))}
          </div>

          {/* Adicionar nova coluna */}
          <div className="add-col-row">
            <input
              value={newCol}
              onChange={(e) => setNewCol(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addColumn()}
              placeholder="Nova coluna (ex: categoria)"
            />
            <button className="btn btn-secondary" onClick={addColumn}>
              + Adicionar
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleGenerate} disabled={loading}>
            {loading ? "Gerando..." : "⬇ Baixar planilha"}
          </button>
        </div>
      </div>
    </div>
  );
}
