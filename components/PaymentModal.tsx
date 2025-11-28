import React from 'react';
import { PaymentMethod } from '../types';

interface PaymentModalProps {
  total: number;
  onClose: () => void;
  onSelectPayment: (method: PaymentMethod) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ total, onClose, onSelectPayment }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-8 animate-bounce-in">
        <div className="text-center mb-6">
          <i className="fas fa-money-bill-wave text-5xl text-green-500 mb-3"></i>
          <h2 className="text-3xl font-bold text-gray-800">Select Payment Method</h2>
          <p className="text-gray-600 text-sm mt-2">Total: <span className="font-bold text-2xl text-green-600">${total.toFixed(2)}</span></p>
        </div>

        <div className="space-y-3 mb-6">
          <button
            onClick={() => onSelectPayment('POS')}
            className="w-full p-4 rounded-lg border-2 border-blue-300 bg-gradient-to-r from-blue-50 to-indigo-50 hover:border-blue-500 hover:shadow-lg transition-all font-semibold text-gray-800 text-lg flex items-center"
          >
            <i className="fas fa-credit-card mr-4 text-blue-600 text-xl w-6"></i>POS / Card
          </button>
          <button
            onClick={() => onSelectPayment('Cash')}
            className="w-full p-4 rounded-lg border-2 border-green-300 bg-gradient-to-r from-green-50 to-emerald-50 hover:border-green-500 hover:shadow-lg transition-all font-semibold text-gray-800 text-lg flex items-center"
          >
            <i className="fas fa-money-bill-alt mr-4 text-green-600 text-xl w-6"></i>Cash
          </button>
          <button
            onClick={() => onSelectPayment('Transfer')}
            className="w-full p-4 rounded-lg border-2 border-purple-300 bg-gradient-to-r from-purple-50 to-pink-50 hover:border-purple-500 hover:shadow-lg transition-all font-semibold text-gray-800 text-lg flex items-center"
          >
            <i className="fas fa-exchange-alt mr-4 text-purple-600 text-xl w-6"></i>Bank Transfer
          </button>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-3 rounded-lg transition-colors"
        >
          <i className="fas fa-times mr-2"></i>Cancel
        </button>
      </div>
    </div>
  );
};