import React, { useEffect, useState } from 'react';
import { Product, Variant } from '../types';

interface VariantModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, variant: Variant) => void;
}

export const VariantModal: React.FC<VariantModalProps> = ({ product, onClose, onAddToCart }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(prev => (prev + 1) % product.variants.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(prev => (prev - 1 + product.variants.length) % product.variants.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const variant = product.variants[activeIndex];
        if (variant) {
          onAddToCart(product, variant);
        }
      } else if (['1', '2', '3', '4', '5', '6', '7', '8', '9'].includes(e.key)) {
         // Quick select by number
         const index = parseInt(e.key) - 1;
         if (index >= 0 && index < product.variants.length) {
             onAddToCart(product, product.variants[index]);
         }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, activeIndex, onAddToCart]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-8 relative">
        <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
            <i className="fas fa-times text-xl"></i>
        </button>
        <div className="text-center mb-6">
          <div className="text-6xl mb-3">{product.image}</div>
          <h2 className="text-2xl font-bold text-gray-800">{product.name}</h2>
          <p className="text-gray-600 text-sm mt-1">Select a variant (Use <span className="font-mono bg-gray-100 px-1 rounded border">↑↓</span> and <span className="font-mono bg-gray-100 px-1 rounded border">Enter</span>)</p>
        </div>

        <div className="space-y-3 mb-6">
          {product.variants.map((variant, index) => (
            <button
              key={variant.id}
              onClick={() => onAddToCart(product, variant)}
              className={`w-full p-4 rounded-lg border-2 transition-all font-semibold flex justify-between items-center outline-none ${
                index === activeIndex
                  ? product.isPremium
                      ? 'bg-orange-100 border-orange-500 shadow-md ring-2 ring-orange-200'
                      : 'bg-blue-100 border-blue-500 shadow-md ring-2 ring-blue-200'
                  : product.isPremium
                      ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-300 hover:border-yellow-500 text-gray-800'
                      : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-300 hover:border-blue-500 text-gray-800'
              }`}
            >
              <div className="flex items-center gap-3">
                  <span className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                      index === activeIndex ? 'bg-gray-800 text-white' : 'bg-white border text-gray-500'
                  }`}>
                      {index + 1}
                  </span>
                  <span>{variant.name}</span>
              </div>
              <span className={product.isPremium ? 'text-orange-600' : 'text-blue-600'}>
                ${variant.price.toFixed(2)}
              </span>
            </button>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 rounded-lg transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};