
import React, { useState } from 'react';
import type { AIRecommendation } from '../types';
import { getAIRecommendations } from '../services/deepseekService';
import { RecommendationCard } from './RecommendationCard';
import { SparklesIcon } from './icons/SparklesIcon';

const Assistant: React.FC = () => {
  const [query, setQuery] = useState('');
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGetRecommendations = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);
    setRecommendations([]);

    try {
      const result = await getAIRecommendations(query);
      setRecommendations(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const quickPrompts = [
    "Algo ligero y saludable",
    "El plato más popular",
    "Sorpréndeme con algo vegetariano",
    "Un maridaje para vino tinto"
  ];

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <SparklesIcon className="h-12 w-12 text-primary mx-auto mb-4" />
          <h2 className="text-4xl md:text-5xl font-display font-bold text-primary mb-4">Tu Sommelier Personal con IA</h2>
          <p className="text-lg text-text-light mb-8">
            ¿No sabes qué pedir? Describe lo que te apetece y nuestra IA te creará una recomendación a medida de nuestro menú.
          </p>

          <form onSubmit={handleGetRecommendations} className="flex flex-col sm:flex-row gap-2 mb-6">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ej: 'Busco algo picante y con mariscos...'"
              className="flex-grow w-full px-4 py-3 text-lg border-2 border-gray-200  focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent transition"
              disabled={isLoading}
            />
            <button
              type="submit"
              className="bg-primary text-white font-bold py-3 px-8  hover:bg-slate-700 transition-colors duration-300 disabled:bg-gray-400 flex items-center justify-center"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="animate-spin  h-5 w-5 border-b-2 border-white"></div>
              ) : (
                'Recomendar'
              )}
            </button>
          </form>
          
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {quickPrompts.map(prompt => (
              <button key={prompt} onClick={() => setQuery(prompt)} disabled={isLoading} className="bg-gray-100 text-sm text-text-light px-3 py-1  hover:bg-gray-200 transition">
                {prompt}
              </button>
            ))}
          </div>

        </div>

        {error && <p className="text-red-500 mt-4">{error}</p>}

        {recommendations.length > 0 && (
          <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
            {recommendations.map((rec, index) => (
              <RecommendationCard key={index} recommendation={rec} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Assistant;
