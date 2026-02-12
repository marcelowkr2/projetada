import { useState, useEffect } from 'react';
import api from '../api/api';
import type { ProductionReport } from '../types';
import { Lightbulb, TrendingUp, DollarSign, RefreshCw, Package, AlertTriangle } from 'lucide-react';

const Suggestions = () => {
  const [report, setReport] = useState<ProductionReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const fetchSuggestions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/products/suggestion');
      setReport(response.data);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalUnits = report?.suggestions.reduce((acc, s) => acc + s.quantity, 0) || 0;

  return (
    <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Lightbulb className="text-amber-400" />
            Otimização de Produção
          </h1>
          <p className="text-slate-400 mt-1">Análise inteligente baseada no estoque atual de matérias-primas.</p>
        </div>
        <button 
          onClick={fetchSuggestions}
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-xl font-semibold transition-all border border-slate-700 active:scale-95 disabled:opacity-50"
        >
          <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
          Recalcular Sugestões
        </button>
      </header>

      <div className="bg-blue-600/10 border border-blue-500/20 p-6 rounded-2xl flex items-start gap-4">
        <AlertTriangle className="text-blue-400 shrink-0" size={24} />
        <p className="text-blue-100/80 text-sm leading-relaxed">
          Este relatório utiliza um algoritmo de **priorização por valor**. Ele sugere a produção de itens que geram maior receita total, 
          consumindo as matérias-primas disponíveis de forma a maximizar o retorno financeiro imediato.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          <p className="text-slate-400 animate-pulse">Processando inventário e calculando rotas de produção...</p>
        </div>
      ) : report ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-800/50 border border-slate-700/50 p-8 rounded-2xl shadow-xl flex items-center gap-6 group hover:border-emerald-500/30 transition-colors">
              <div className="bg-emerald-500/10 p-4 rounded-2xl group-hover:scale-110 transition-transform">
                <DollarSign className="text-emerald-500" size={32} />
              </div>
              <div>
                <p className="text-slate-400 text-xs uppercase font-bold tracking-widest">Receita Bruta Estimada</p>
                <p className="text-4xl font-black text-white mt-1">
                  R$ {report.grandTotalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
            <div className="bg-slate-800/50 border border-slate-700/50 p-8 rounded-2xl shadow-xl flex items-center gap-6 group hover:border-blue-500/30 transition-colors">
              <div className="bg-blue-500/10 p-4 rounded-2xl group-hover:scale-110 transition-transform">
                <TrendingUp className="text-blue-500" size={32} />
              </div>
              <div>
                <p className="text-slate-400 text-xs uppercase font-bold tracking-widest">Volume de Produção</p>
                <p className="text-4xl font-black text-white mt-1">
                  {totalUnits.toLocaleString()} <span className="text-lg font-medium text-slate-500 uppercase">unidades</span>
                </p>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-6 border-b border-slate-700/50 bg-slate-800/30">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Package size={20} className="text-blue-400" />
                Plano de Ação Sugerido
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/50 text-slate-400 text-sm uppercase tracking-wider">
                    <th className="px-6 py-4 font-semibold">Produto</th>
                    <th className="px-6 py-4 font-semibold text-center">Quantidade</th>
                    <th className="px-6 py-4 text-right font-semibold">Preço Unit.</th>
                    <th className="px-6 py-4 text-right font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {report.suggestions.map((s, idx) => (
                    <tr key={idx} className="hover:bg-slate-700/30 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-blue-400 text-xs font-bold border border-slate-700">
                            {idx + 1}
                          </div>
                          <div>
                            <p className="font-bold text-white">{s.productName}</p>
                            <p className="text-xs text-slate-500 font-mono">{s.productCode}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="bg-blue-500/10 text-blue-400 px-4 py-1 rounded-full font-bold border border-blue-500/20">
                          {s.quantity} un
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-slate-300">
                        R$ {s.unitPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="font-black text-emerald-400">
                          R$ {s.totalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </p>
                      </td>
                    </tr>
                  ))}
                  {report.suggestions.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-24 text-center">
                        <div className="flex flex-col items-center justify-center space-y-4 opacity-20">
                          <Package size={64} />
                          <p className="text-xl font-bold italic">Estoque insuficiente para novas produções.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
                {report.suggestions.length > 0 && (
                  <tfoot>
                    <tr className="bg-slate-900/50">
                      <td colSpan={3} className="px-6 py-6 text-right font-bold text-slate-400 uppercase tracking-widest text-xs">
                        Soma dos Valores
                      </td>
                      <td className="px-6 py-6 text-right">
                        <p className="text-2xl font-black text-white">
                          R$ {report.grandTotalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </p>
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-24 bg-slate-800/50 rounded-2xl border border-slate-700/50">
          <p className="text-slate-500 italic">Não foi possível gerar o relatório de sugestões.</p>
        </div>
      )}
    </div>
  );
};

export default Suggestions;
