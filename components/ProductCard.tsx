import React, { useState } from 'react';
import { Product, Variant } from '../types';

interface ProductCardProps {
  product: Product;
  onClick: (product: Product) => void;
  onAddToCart: (product: Product, variant: Variant, quantity: number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onClick, onAddToCart }) => {
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const getQuantity = (variantId: string) => quantities[variantId] || 1;

  const updateQuantity = (e: React.MouseEvent, variantId: string, delta: number) => {
    e.stopPropagation();
    setQuantities(prev => ({
      ...prev,
      [variantId]: Math.max(1, (prev[variantId] || 1) + delta)
    }));
  };

  const handleAddToCart = (e: React.MouseEvent, variant: Variant) => {
    e.stopPropagation();
    const qty = getQuantity(variant.id);
    onAddToCart(product, variant, qty);
    setQuantities(prev => ({ ...prev, [variant.id]: 1 }));
  };

  return (
    <div
      className={`rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden hover:scale-105 cursor-pointer flex flex-col h-full ${
        product.isPremium
          ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-300'
          : 'bg-white'
      }`}
      onClick={() => onClick(product)}
    >
      {product.isPremium && (
        <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white py-0.5 text-center text-[10px] font-bold uppercase tracking-wide">
          <i className="fas fa-crown mr-1"></i>Premium
        </div>
      )}
      <div className={`flex-1 p-3 ${product.isPremium ? 'bg-gradient-to-br from-yellow-100 to-orange-100' : 'bg-gradient-to-br from-blue-100 to-indigo-100'}`}>
        <div className="text-center">
            <div className="text-4xl mb-1">{product.image}</div>
            <h3 className="font-bold text-gray-800 text-base leading-tight truncate px-1">{product.name}</h3>
            <p className="text-[10px] text-gray-600 mb-2">Code: {product.barcode}</p>
        </div>
        
        <div className="space-y-1.5 mt-1">
          {product.variants.map(variant => (
            <div 
                key={variant.id} 
                onClick={e => e.stopPropagation()} 
                className="bg-white bg-opacity-70 rounded p-1.5 border border-gray-200 shadow-sm"
            >
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="font-semibold text-gray-700 truncate mr-1">{variant.name}</span>
                <span className={`${product.isPremium ? 'text-orange-600' : 'text-blue-600'} font-bold`}>
                  ${variant.price.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center bg-white rounded border border-gray-300 h-6">
                  <button 
                    className="px-1.5 text-gray-600 hover:bg-gray-100 transition-colors h-full flex items-center"
                    onClick={(e) => updateQuantity(e, variant.id, -1)}
                  >
                      <i className="fas fa-minus text-[10px]"></i>
                  </button>
                  <span className="px-1 text-xs font-semibold min-w-[1.25rem] text-center">{getQuantity(variant.id)}</span>
                  <button 
                    className="px-1.5 text-gray-600 hover:bg-gray-100 transition-colors h-full flex items-center"
                    onClick={(e) => updateQuantity(e, variant.id, 1)}
                  >
                      <i className="fas fa-plus text-[10px]"></i>
                  </button>
                </div>
                <button
                  onClick={(e) => handleAddToCart(e, variant)}
                  className={`flex-1 px-1 h-6 rounded text-white text-[10px] font-bold shadow transition-colors flex justify-center items-center gap-1 ${
                    product.isPremium 
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600' 
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  <i className="fas fa-plus"></i> Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};