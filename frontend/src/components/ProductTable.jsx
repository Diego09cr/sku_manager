export default function ProductTable({ products, onEdit, onDelete }) {
  if (products.length === 0) {
    return (
      <div className="empty-state">
        <p>Nenhum produto cadastrado ainda.</p>
        <p>Importe uma planilha ou crie um novo produto.</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="product-table">
        <thead>
          <tr>
            <th>SKU</th>
            <th>Nome</th>
            <th>Preço</th>
            <th>Estoque</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td><span className="sku-badge">{p.sku}</span></td>
              <td>{p.name}</td>
              <td>R$ {Number(p.price).toFixed(2)}</td>
              <td>
                <span className={`stock-pill ${p.stock === 0 ? "out" : p.stock < 5 ? "low" : "ok"}`}>
                  {p.stock}
                </span>
              </td>
              <td className="actions-cell">
                <button className="btn-icon edit" onClick={() => onEdit(p)} title="Editar">✏️</button>
                <button className="btn-icon del"  onClick={() => onDelete(p.id)} title="Excluir">🗑</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
