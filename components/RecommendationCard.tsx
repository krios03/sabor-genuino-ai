
import React from 'react';
import type { AIRecommendation } from '../types';
import { QuoteIcon } from './icons/QuoteIcon';

interface RecommendationCardProps {
  recommendation: AIRecommendation;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({ recommendation }) => {
  return (
    <div className="bg-white  shadow-lg p-6 border-t-4 border-secondary flex flex-col h-full">
      <h3 className="text-2xl font-bold font-display text-primary mb-2">{recommendation.dishName}</h3>
      <p className="text-text-light mb-4 flex-grow">{recommendation.description}</p>
      <div className="bg-amber-50 p-4  mt-auto">
        <div className="flex items-start gap-3">
          <QuoteIcon className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
          <div>
            <p className="font-semibold text-sm text-amber-800">Sugerencia del Chef IA:</p>
            <p className="text-amber-700 italic text-sm">"{recommendation.reasonForRecommendation}"</p>
          </div>
        </div>
      </div>
    </div>
  );
};
