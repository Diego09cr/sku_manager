import { useState } from "react";

export default function ImportPanel({ onImport, showToast, api }) {
  const [dragging, setDragging]   = useState(false);
  const [loading, setLoading]     = useState(false);
  const [fileName, setFileName]   = useState(null);

  const doUpload = async (file) => {
    if (!file) return;
    if (!file.name.endsWith(".xlsx")) {
      showToast("Envie um arquivo .xlsx", "error");
      return;
    }

    setLoading(true);
    setFileName(file.name);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res  = await fetch(`${api}/import`, { method: "POST", body: formData });
      const data = await res.json();

      if (res.ok) {
        showToast(`✓ Importados: ${data.imported} | Ignorados: ${data.skipped}`);
        onImport();
      } else {
        showToast(data.detail || "Erro ao importar.", "error");
      }
    } catch {
      showToast("Erro de conexão.", "error");
    } finally {
      setLoading(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    doUpload(e.dataTransfer.files[0]);
  };

  const onFileChange = (e) => doUpload(e.target.files[0]);

  return (
    <section
      className={`import-panel ${dragging ? "dragging" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <div className="import-icon">📂</div>
      <p className="import-label">
        {loading
          ? "Importando..."
          : fileName
          ? `Arquivo carregado: ${fileName}`
          : "Arraste uma planilha .xlsx aqui ou clique para escolher"}
      </p>
      <p className="import-hint">
        A planilha precisa ter a coluna <code>name</code> (obrigatória), e opcionalmente <code>price</code> e <code>stock</code>.
      </p>

      <label className="btn btn-secondary" style={{ cursor: "pointer" }}>
        {loading ? "Aguarde..." : "Escolher arquivo"}
        <input
          type="file"
          accept=".xlsx"
          style={{ display: "none" }}
          onChange={onFileChange}
          disabled={loading}
        />
      </label>
    </section>
  );
}
