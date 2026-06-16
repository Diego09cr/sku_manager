import { useState, useEffect } from "react";

export default function ProductModal({ product, onSave, onClose }) {
  const isEdit = Boolean(product);

  const [form, setForm] = useState({
    name:  "",
    price: "",
    stock: "",
  });

  // Se for edição, preenche o formulário com os dados do produto
  useEffect(() => {
    if (product) {
      setForm({
        name:  product.name,
        price: product.price,
        stock: product.stock,
      });
    }
  }, [product]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(
      { name: form.name, price: Number(form.price), stock: Number(form.stock) },
      isEdit ? product.id : null
    );
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEdit ? `Editar — ${product.sku}` : "Novo Produto"}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <label>
            Nome do produto *
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Ex: Camiseta Azul M"
              required
              autoFocus
            />
          </label>

          <div className="form-row">
            <label>
              Preço (R$)
              <input
                name="price"
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={handleChange}
                placeholder="0.00"
              />
            </label>

            <label>
              Estoque
              <input
                name="stock"
                type="number"
                min="0"
                value={form.stock}
                onChange={handleChange}
                placeholder="0"
              />
            </label>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              {isEdit ? "Salvar alterações" : "Criar produto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
