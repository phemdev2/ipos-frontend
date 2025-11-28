import React from 'react';
import { CartItem } from '../types';

interface CartManagerModalProps {
  carts: CartItem[][];
  activeCartIndex: number;
  onSwitchCart: (index: number) => void;
  onDeleteCart: (index: number) => void;
  onCreateCart: () => void;
  onClose: () => void;
}

export const CartManagerModal: React.FC<CartManagerModalProps> = ({
  carts,
  activeCartIndex,
  onSwitchCart,
  onDeleteCart,
  onCreateCart,
  onClose
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 lg:hidden z-50 flex items-end">
      <div className="bg-white w-full rounded-t-2xl p-6 shadow-xl animate-slide-up">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Manage Carts</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <i className="fas fa-times text-2xl"></i>
          </button>
        </div>
        <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
          {carts.map((c, index) => (
            <div key={index} className="flex gap-2">
              <button
                onClick={() => onSwitchCart(index)}
                className={`flex-1 px-4 py-3 rounded-lg font-semibold transition-all text-left flex justify-between items-center ${
                  activeCartIndex === index
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span><i className="fas fa-shopping-cart mr-2"></i>Cart {index + 1}</span>
                <span className={`text-sm ${activeCartIndex === index ? 'text-blue-200' : 'text-gray-500'}`}>{c.length} items</span>
              </button>
              {carts.length > 1 && (
                <button
                  onClick={() => onDeleteCart(index)}
                  className="px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                  title="Delete cart"
                >
                  <i className="fas fa-trash"></i>
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          onClick={onCreateCart}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition-colors"
        >
          <i className="fas fa-plus mr-2"></i>Create New Cart
        </button>
      </div>
    </div>
  );
};