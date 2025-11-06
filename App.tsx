import React, { useState, useCallback } from 'react';
import { generatePricingStrategy } from './services/geminiService';
import PriceChart from './components/PriceChart';
import LoadingSpinner from './components/LoadingSpinner';
import { DollarSignIcon, UsersIcon, CalendarIcon } from './components/IconComponents';
import type { PricingStrategy, ChartData } from './types';

const App: React.FC = () => {
  const [cost, setCost] = useState<string>('50');
  const [competitorPrices, setCompetitorPrices] = useState<string>('80, 95, 110');
  const [seasonality, setSeasonality] = useState<string>('Média');
  const [productDescription, setProductDescription] = useState<string>('Tênis de corrida de alta performance com tecnologia de amortecimento avançada, ideal para maratonistas.');
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [strategy, setStrategy] = useState<PricingStrategy | null>(null);
  const [chartData, setChartData] = useState<ChartData[]>([]);

  const parseAndValidatePrices = (priceString: string): number[] | null => {
    try {
      const prices = priceString.split(',').map(p => {
        const num = parseFloat(p.trim());
        if (isNaN(num) || num <= 0) throw new Error("Preço inválido encontrado.");
        return num;
      });
      return prices;
    } catch {
      return null;
    }
  };

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStrategy(null);
    setChartData([]);
    
    const parsedCost = parseFloat(cost);
    if (isNaN(parsedCost) || parsedCost <= 0) {
      setError("O custo do produto deve ser um número positivo.");
      return;
    }

    const parsedCompetitorPrices = parseAndValidatePrices(competitorPrices);
    if (!parsedCompetitorPrices || parsedCompetitorPrices.length === 0) {
      setError("Os preços dos concorrentes devem ser uma lista de números positivos separados por vírgula.");
      return;
    }
    
    if (productDescription.trim().length < 10) {
      setError("A descrição do produto deve ter pelo menos 10 caracteres.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await generatePricingStrategy(parsedCost, parsedCompetitorPrices, seasonality, productDescription);
      setStrategy(result);

      const newChartData: ChartData[] = [
        { name: 'Seu Custo', price: parsedCost, fill: '#f87171' }, // red-400
        ...parsedCompetitorPrices.map((p, i) => ({
          name: `Conc. ${i + 1}`,
          price: p,
          fill: '#9ca3af', // gray-400
        })),
        { name: 'Recomendado', price: result.preco_recomendado, fill: '#4ade80' }, // green-400
      ];
      setChartData(newChartData);

    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocorreu um erro desconhecido.");
    } finally {
      setIsLoading(false);
    }
  }, [cost, competitorPrices, seasonality, productDescription]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
      <main className="container mx-auto p-4 md:p-8">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
            Gerador de Estratégias de Preço
          </h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Utilize o poder da IA para simular preços ideais com base em custos, concorrência e demanda sazonal.
          </p>
        </header>

        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-800/50 p-6 md:p-8 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Custo do Produto */}
              <div className="col-span-1">
                <label htmlFor="cost" className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  <DollarSignIcon className="w-5 h-5 mr-2 text-indigo-500" /> Custo do Produto (R$)
                </label>
                <input
                  type="number"
                  id="cost"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="w-full p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  placeholder="Ex: 50.00"
                  required
                  step="0.01"
                />
              </div>

              {/* Demanda Sazonal */}
              <div className="col-span-1">
                 <label htmlFor="seasonality" className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  <CalendarIcon className="w-5 h-5 mr-2 text-indigo-500" /> Demanda Sazonal
                </label>
                <select
                  id="seasonality"
                  value={seasonality}
                  onChange={(e) => setSeasonality(e.target.value)}
                  className="w-full p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                >
                  <option>Baixa</option>
                  <option>Média</option>
                  <option>Alta</option>
                </select>
              </div>

              {/* Preços dos Concorrentes */}
              <div className="col-span-1 md:col-span-2">
                <label htmlFor="competitorPrices" className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  <UsersIcon className="w-5 h-5 mr-2 text-indigo-500" /> Preços dos Concorrentes (R$)
                </label>
                <input
                  type="text"
                  id="competitorPrices"
                  value={competitorPrices}
                  onChange={(e) => setCompetitorPrices(e.target.value)}
                  className="w-full p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  placeholder="Ex: 80, 95.50, 110"
                  required
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Separe os valores por vírgula.</p>
              </div>

              {/* Descrição do Produto */}
              <div className="col-span-1 md:col-span-2">
                <label htmlFor="productDescription" className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
                  Descrição do Produto
                </label>
                <textarea
                  id="productDescription"
                  rows={4}
                  value={productDescription}
                  onChange={(e) => setProductDescription(e.target.value)}
                  className="w-full p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  placeholder="Descreva seu produto, seus diferenciais e público-alvo."
                  required
                ></textarea>
              </div>
            </div>
            
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-6 py-3 px-6 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-all flex items-center justify-center"
            >
              {isLoading ? 'Gerando...' : 'Gerar Estratégia'}
            </button>
          </form>
        </div>

        {isLoading && <LoadingSpinner />}
        {error && <div className="mt-8 max-w-4xl mx-auto p-4 bg-red-100 dark:bg-red-900/50 border-l-4 border-red-500 text-red-700 dark:text-red-300 rounded-lg" role="alert"><p>{error}</p></div>}

        {strategy && (
          <div className="mt-10 max-w-4xl mx-auto space-y-8 animate-fade-in">
            <h2 className="text-3xl font-bold text-center text-slate-800 dark:text-slate-200">Estratégia Recomendada</h2>
            
            {/* Cards de Preços */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 text-center">
                <h3 className="text-lg font-semibold text-slate-600 dark:text-slate-400">Preço Recomendado</h3>
                <p className="text-5xl font-extrabold text-green-500 my-2">R$ {strategy.preco_recomendado.toFixed(2)}</p>
              </div>
              <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 text-center">
                <h3 className="text-lg font-semibold text-slate-600 dark:text-slate-400">Faixa de Preço Sugerida</h3>
                <p className="text-3xl font-bold text-slate-800 dark:text-slate-200 my-3">
                  R$ {strategy.faixa_de_preco.min.toFixed(2)} - R$ {strategy.faixa_de_preco.max.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Gráfico */}
            {chartData.length > 0 && <PriceChart data={chartData} />}

            {/* Justificativa */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
              <h3 className="text-2xl font-bold mb-4">Justificativa da Estratégia</h3>
              <div className="prose prose-slate dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: strategy.justificativa_estrategia.replace(/\n/g, '<br />') }} />
            </div>
          </div>
        )}
      </main>
      <footer className="text-center py-4 text-sm text-slate-500 dark:text-slate-400">
        <p>Powered by Gemini API</p>
      </footer>
    </div>
  );
};

export default App;
