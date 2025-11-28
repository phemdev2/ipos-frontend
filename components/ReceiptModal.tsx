import React from 'react';
import { CartItem, PaymentMethod } from '../types';

interface ReceiptModalProps {
  cart: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  cart,
  subtotal,
  tax,
  total,
  paymentMethod,
  onClose
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-8 animate-bounce-in">
        <div className="text-center mb-6">
          <i className="fas fa-check-circle text-5xl text-green-500 mb-3"></i>
          <h2 className="text-3xl font-bold text-gray-800">Payment Successful!</h2>
          <p className="text-gray-600 text-sm mt-2">Payment Method: <span className="font-bold text-blue-600">{paymentMethod}</span></p>
        </div>

        <div className="bg-gray-50 p-6 rounded-lg mb-6 border-2 border-dashed border-gray-300">
          <p className="text-center text-gray-600 mb-4 font-bold uppercase tracking-widest">Receipt</p>
          <div className="space-y-2 text-sm mb-4 max-h-48 overflow-y-auto">
            {cart.map((item, idx) => (
              <div key={`${item.productId}-${item.variantId}-${idx}`} className="flex justify-between text-gray-700">
                <div>
                  <span>{item.quantity}x {item.name} ({item.variantName})</span>
                  {item.isPremium && (
                    <span className="ml-2 text-orange-600 font-bold">
                      <i className="fas fa-crown text-xs"></i>
                    </span>
                  )}
                </div>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t-2 border-dashed border-gray-300 pt-4 space-y-2">
            <div className="flex justify-between text-gray-700">
              <span>Subtotal:</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Tax (10%):</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-blue-600 border-t border-gray-300 pt-2">
              <span>Total:</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <p className="text-center text-gray-600 text-sm mb-6">Thank you for your purchase!</p>

        <button
          onClick={onClose}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 rounded-lg transition-all duration-300"
        >
          <i className="fas fa-home mr-2"></i>
          New Transaction
        </button>
      </div>
    </div>
  );
};