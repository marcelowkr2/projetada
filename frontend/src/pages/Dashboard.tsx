import { useState, useEffect } from 'react';
import api from '../api/api';
import { Package, Truck, Lightbulb, DollarSign, TrendingUp, AlertCircle, Info } from 'lucide-react';
import type { Product, RawMaterial, ProductionReport } from '../types';

const Dashboard = () => {
  const [productsCount, setProductsCount] = useState(0);
  const [rawMaterialsCount, setRawMaterialsCount] = useState(0);
  const [report, setReport] = useState<ProductionReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, rmRes, sRes] = await Promise.all([
          api.get<Product[]>('/products'),
          api.get<RawMaterial[]>('/raw-materials'),
          api.get<ProductionReport>('/products/suggestion')
        ]);
        setProductsCount(pRes.data.length);
        setRawMaterialsCount(rmRes.data.length);
        setReport(sRes.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const stats = [
    { label: 'Total de Produtos', value: productsCount, icon: Package, color: 'bg-blue-500' },
    { label: 'Matérias-Primas', value: rawMaterialsCount, icon: Truck, color: 'bg-emerald-500' },
    { label: 'Receita Potencial', value: `R$ ${report?.grandTotalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}`, icon: DollarSign, color: 'bg-amber-500' },
    { label: 'Sugestões de Prod.', value: report?.suggestions.length || 0, icon: Lightbulb, color: 'bg-indigo-500' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold text-white">Dashboard Overview</h1>
        <p className="text-slate-400 mt-2">Visão geral do seu inventário e produção.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-slate-800/50 border border-slate-700/50 p-6 rounded-2xl hover:border-blue-500/50 transition-colors group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">{stat.label}</p>
                <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-xl shadow-lg group-hover:scale-110 transition-transform`}>
                <stat.icon size={24} className="text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Production Focus */}
        <div className="lg:col-span-2 bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <TrendingUp className="text-blue-400" size={20} />
              Principais Sugestões
            </h2>
          </div>
          <div className="space-y-4">
            {report?.suggestions.slice(0, 5).map((sug, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-xl border border-slate-800">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold">
                    {i + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-white">{sug.productName}</p>
                    <p className="text-sm text-slate-400">Pode produzir: {sug.quantity} unidades</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-emerald-400 font-bold">R$ {sug.totalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                  <p className="text-xs text-slate-500">Valor Total</p>
                </div>
              </div>
            ))}
            {!report?.suggestions.length && (
              <div className="text-center py-12 text-slate-500">
                <AlertCircle size={48} className="mx-auto mb-4 opacity-20" />
                <p>Nenhuma sugestão de produção no momento.</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Tips/Info */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-2xl text-white shadow-xl shadow-blue-900/20">
            <div className="flex items-center gap-3 mb-4">
              <Info size={24} />
              <h3 className="font-bold text-lg">Dica do Sistema</h3>
            </div>
            <p className="text-blue-100 text-sm leading-relaxed">
              Mantenha seu estoque de matérias-primas atualizado para receber sugestões de produção mais precisas. 
              O sistema prioriza itens com maior margem de lucro.
            </p>
          </div>

          <div className="bg-slate-800/50 border border-slate-700/50 p-6 rounded-2xl">
            <h3 className="text-white font-bold mb-4">Status do Inventário</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Matérias-Primas Ativas</span>
                <span className="text-white font-bold">{rawMaterialsCount}</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full w-3/4"></div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Produtos Cadastrados</span>
                <span className="text-white font-bold">{productsCount}</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full w-1/2"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
