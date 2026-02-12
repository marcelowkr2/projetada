import { useState, useEffect } from 'react';
import api from '../api/api';
import type { RawMaterial } from '../types';
import { Plus, Edit, Trash, Save, X, Search, Truck } from 'lucide-react';

const RawMaterials = () => {
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<RawMaterial>({ code: '', name: '', stockQuantity: 0 });

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    try {
      const response = await api.get('/raw-materials');
      setMaterials(response.data);
    } catch (error) {
      console.error('Error fetching materials:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (material: RawMaterial) => {
    setEditingId(material.id || null);
    setFormData(material);
    setShowForm(true);
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ code: '', name: '', stockQuantity: 0 });
    setShowForm(false);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Tem certeza que deseja excluir esta matéria-prima?')) {
      try {
        await api.delete(`/raw-materials/${id}`);
        fetchMaterials();
      } catch (error) {
        alert('Erro ao excluir. Pode estar sendo usada em algum produto.');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/raw-materials/${editingId}`, formData);
      } else {
        await api.post('/raw-materials', formData);
      }
      handleCancel();
      fetchMaterials();
    } catch (error) {
      alert('Erro ao salvar matéria-prima.');
    }
  };

  const filteredMaterials = materials.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Truck className="text-blue-500" />
            Matérias-Primas
          </h1>
          <p className="text-slate-400 mt-1">Gerencie seu estoque de insumos industriais.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-blue-900/20 active:scale-95"
        >
          {showForm ? <X size={20} /> : <Plus size={20} />}
          {showForm ? 'Fechar' : 'Nova Matéria-Prima'}
        </button>
      </header>

      {showForm && (
        <div className="bg-slate-800/50 border border-slate-700/50 p-8 rounded-2xl shadow-xl animate-in zoom-in-95 duration-200">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            {editingId ? <Edit size={20} className="text-blue-400" /> : <Plus size={20} className="text-blue-400" />}
            {editingId ? 'Editar Matéria-Prima' : 'Cadastrar Nova Matéria-Prima'}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-400 ml-1">Código do Insumo</label>
              <input
                type="text"
                required
                placeholder="Ex: RM-001"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-400 ml-1">Nome da Matéria-Prima</label>
              <input
                type="text"
                required
                placeholder="Ex: Aço Inoxidável"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-400 ml-1">Quantidade em Estoque</label>
              <input
                type="number"
                required
                step="0.01"
                placeholder="0.00"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
                value={formData.stockQuantity}
                onChange={(e) => setFormData({ ...formData, stockQuantity: parseFloat(e.target.value) })}
              />
            </div>
            <div className="md:col-span-3 flex justify-end gap-3 mt-2">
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
                {editingId ? 'Salvar Alterações' : 'Confirmar Cadastro'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-slate-700/50 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-800/30">
          <h2 className="text-xl font-bold text-white">Listagem de Insumos</h2>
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
                <th className="px-6 py-4 font-semibold">Código</th>
                <th className="px-6 py-4 font-semibold">Nome</th>
                <th className="px-6 py-4 font-semibold">Estoque</th>
                <th className="px-6 py-4 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {filteredMaterials.map((material) => (
                <tr key={material.id} className="hover:bg-slate-700/30 transition-colors group">
                  <td className="px-6 py-4">
                    <span className="bg-slate-900 text-blue-400 px-2 py-1 rounded-md text-xs font-mono border border-slate-700">
                      {material.code}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-200">{material.name}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${material.stockQuantity < 10 ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                      <span className={material.stockQuantity < 10 ? 'text-red-400 font-bold' : 'text-slate-300'}>
                        {material.stockQuantity.toLocaleString()}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(material)}
                        className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-all"
                        title="Editar"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(material.id!)}
                        className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                        title="Excluir"
                      >
                        <Trash size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredMaterials.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500 italic">
                    {loading ? 'Carregando dados...' : 'Nenhuma matéria-prima encontrada.'}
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

export default RawMaterials;
