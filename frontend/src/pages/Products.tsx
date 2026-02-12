import { useState, useEffect } from 'react';
import api from '../api/api';
import type { Product, RawMaterial, Composition } from '../types';
import { Plus, Edit, Trash, Save, X, Layers, Search, Package, DollarSign } from 'lucide-react';

const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState<Product>({
    code: '',
    name: '',
    price: 0,
    compositions: []
  });

  const [newComp, setNewComp] = useState<Composition>({
    rawMaterialId: 0,
    quantityNeeded: 0
  });

  useEffect(() => {
    fetchProducts();
    fetchMaterials();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMaterials = async () => {
    try {
      const response = await api.get('/raw-materials');
      setMaterials(response.data);
      if (response.data.length > 0) {
        setNewComp(prev => ({ ...prev, rawMaterialId: response.data[0].id }));
      }
    } catch (error) {
      console.error('Error fetching materials:', error);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingId(product.id || null);
    setFormData({
      ...product,
      compositions: product.compositions.map(c => ({
        rawMaterialId: c.rawMaterialId || (c as any).rawMaterial?.id,
        quantityNeeded: c.quantityNeeded,
        rawMaterialName: c.rawMaterialName || (c as any).rawMaterial?.name
      }))
    });
    setShowForm(true);
  };

  const handleCancel = () => {
    setEditingId(null);
    setShowForm(false);
    setFormData({ code: '', name: '', price: 0, compositions: [] });
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Deseja realmente excluir este produto?')) {
      try {
        await api.delete(`/products/${id}`);
        fetchProducts();
      } catch (error) {
        alert('Erro ao excluir produto.');
      }
    }
  };

  const addComposition = () => {
    if (newComp.quantityNeeded <= 0) return;
    
    const material = materials.find(m => m.id === Number(newComp.rawMaterialId));
    if (!material) return;

    if (formData.compositions.some(c => c.rawMaterialId === material.id)) {
        alert('Este insumo já está na composição.');
        return;
    }

    setFormData({
      ...formData,
      compositions: [...formData.compositions, { ...newComp, rawMaterialName: material.name }]
    });
    setNewComp({ ...newComp, quantityNeeded: 0 });
  };

  const removeComposition = (rmId: number) => {
    setFormData({
      ...formData,
      compositions: formData.compositions.filter(c => c.rawMaterialId !== rmId)
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.compositions.length === 0) {
      alert('Adicione pelo menos um insumo à composição.');
      return;
    }
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, formData);
      } else {
        await api.post('/products', formData);
      }
      handleCancel();
      fetchProducts();
    } catch (error) {
      alert('Erro ao salvar produto.');
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Package className="text-blue-500" />
            Catálogo de Produtos
          </h1>
          <p className="text-slate-400 mt-1">Gerencie os produtos finais e suas composições.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-blue-900/20 active:scale-95"
        >
          {showForm ? <X size={20} /> : <Plus size={20} />}
          {showForm ? 'Fechar' : 'Novo Produto'}
        </button>
      </header>

      {showForm && (
        <div className="bg-slate-800/50 border border-slate-700/50 p-8 rounded-2xl shadow-xl animate-in zoom-in-95 duration-200">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            {editingId ? <Edit size={20} className="text-blue-400" /> : <Plus size={20} className="text-blue-400" />}
            {editingId ? 'Editar Produto' : 'Cadastrar Novo Produto'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-400 ml-1">Código do Produto</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: PROD-100"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-400 ml-1">Nome Comercial</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Painel Solar X1"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-400 ml-1">Preço de Venda (R$)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    type="number"
                    required
                    step="0.01"
                    placeholder="0.00"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-700/50 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Layers size={18} className="text-blue-400" />
                Composição do Produto
              </h3>
              <div className="flex flex-col md:flex-row gap-4 items-end">
                <div className="flex-1 space-y-2">
                  <label className="text-xs font-semibold text-slate-500 uppercase ml-1">Selecionar Insumo</label>
                  <select
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                    value={newComp.rawMaterialId}
                    onChange={(e) => setNewComp({ ...newComp, rawMaterialId: Number(e.target.value) })}
                  >
                    {materials.map(m => (
                      <option key={m.id} value={m.id}>{m.name} (Disponível: {m.stockQuantity})</option>
                    ))}
                  </select>
                </div>
                <div className="w-full md:w-40 space-y-2">
                  <label className="text-xs font-semibold text-slate-500 uppercase ml-1">Qtd. Necessária</label>
                  <input
                    type="number"
                    step="0.01"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                    value={newComp.quantityNeeded}
                    onChange={(e) => setNewComp({ ...newComp, quantityNeeded: parseFloat(e.target.value) })}
                  />
                </div>
                <button
                  type="button"
                  onClick={addComposition}
                  className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-xl font-semibold transition-all"
                >
                  Adicionar
                </button>
              </div>

              <div className="mt-4 space-y-2">
                {formData.compositions.map((comp) => (
                  <div key={comp.rawMaterialId} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                    <span className="text-slate-200">{comp.rawMaterialName}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-blue-400 font-bold">{comp.quantityNeeded} un</span>
                      <button
                        type="button"
                        onClick={() => removeComposition(comp.rawMaterialId)}
                        className="text-red-400 hover:text-red-300 p-1"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </div>
                ))}
                {formData.compositions.length === 0 && (
                  <p className="text-center py-4 text-slate-500 text-sm italic">Nenhum insumo adicionado ainda.</p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-3 rounded-xl font-semibold text-slate-400 hover:bg-slate-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-900/20 active:scale-95"
              >
                <Save size={20} />
                {editingId ? 'Salvar Alterações' : 'Confirmar Produto'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-slate-700/50 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-800/30">
          <h2 className="text-xl font-bold text-white">Catálogo de Vendas</h2>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text"
              placeholder="Buscar por nome ou código..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/50 text-slate-400 text-sm uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">Produto</th>
                <th className="px-6 py-4 font-semibold">Preço</th>
                <th className="px-6 py-4 font-semibold">Composição</th>
                <th className="px-6 py-4 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-slate-700/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-bold text-white">{product.name}</p>
                      <p className="text-xs text-slate-500 font-mono">{product.code}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-emerald-400 font-bold">
                      R$ {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {product.compositions.map((c, i) => (
                        <span key={i} className="text-[10px] bg-slate-900 text-slate-400 px-2 py-0.5 rounded border border-slate-700">
                          {c.rawMaterialName}: {c.quantityNeeded}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(product)}
                        className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-all"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id!)}
                        className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                      >
                        <Trash size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500 italic">
                    {loading ? 'Carregando catálogo...' : 'Nenhum produto cadastrado.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Products;
