import React from 'react';
import { CartItem } from '../types';

interface CartProps {
  cart: CartItem[];
  onRemove: (productId: number, variantId: string) => void;
  onUpdateQuantity: (productId: number, variantId: string, quantity: number) => void;
  onClearCart: () => void;
  onCheckout: () => void;
  subtotal: number;
  tax: number;
  total: number;
}

export const Cart: React.FC<CartProps> = ({
  cart,
  onRemove,
  onUpdateQuantity,
  onClearCart,
  onCheckout,
  subtotal,
  tax,
  total
}) => {
  return (
    <div className="bg-white rounded-lg shadow-xl h-full flex flex-col overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 rounded-t-lg flex-none flex justify-between items-center">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <i className="fas fa-shopping-cart"></i>
          Cart ({cart.length})
        </h2>
        {cart.length > 0 && (
            <button 
                onClick={onClearCart}
                className="text-blue-100 hover:text-white hover:bg-red-500 hover:bg-opacity-20 p-2 rounded-full transition-all"
                title="Clear Cart"
            >
                <i className="fas fa-trash-alt"></i>
            </button>
        )}
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {cart.length === 0 ? (
          <div className="text-center py-8 flex flex-col items-center justify-center h-full">
            <i className="fas fa-inbox text-4xl text-gray-300 mb-3"></i>
            <p className="text-gray-500 font-semibold">Your cart is empty</p>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-100 text-gray-600 text-xs uppercase sticky top-0 z-10 shadow-sm">
                  <tr>
                    <th className="p-3 font-semibold">Item</th>
                    <th className="p-3 font-semibold text-center">Qty</th>
                    <th className="p-3 font-semibold text-right">Price</th>
                    <th className="p-3 font-semibold text-right">Total</th>
                    <th className="p-3 font-semibold w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {cart.map((item, idx) => (
                    <tr key={`${item.productId}-${item.variantId}-${idx}`} className="hover:bg-blue-50 transition-colors group">
                      <td className="p-3 align-middle">
                        <div className="font-bold text-gray-800 leading-tight">{item.name}</div>
                        <div className="text-xs text-gray-500">{item.variantName}</div>
                        {item.isPremium && (
                          <span className="inline-block mt-1 bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                            Premium
                          </span>
                        )}
                      </td>
                      <td className="p-3 align-middle">
                        <div className="flex items-center justify-center bg-gray-100 rounded border border-gray-200 w-max mx-auto">
                          <button
                            onClick={() => onUpdateQuantity(item.productId, item.variantId, item.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded-l transition-colors active:bg-gray-300"
                          >
                            <i className="fas fa-minus text-[10px]"></i>
                          </button>
                          <span className="w-8 text-center font-bold text-gray-800 text-xs">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQuantity(item.productId, item.variantId, item.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded-r transition-colors active:bg-gray-300"
                          >
                            <i className="fas fa-plus text-[10px]"></i>
                          </button>
                        </div>
                      </td>
                      <td className="p-3 align-middle text-right text-gray-600 font-medium">
                        ${item.price.toFixed(2)}
                      </td>
                      <td className="p-3 align-middle text-right font-bold text-gray-800">
                        ${(item.price * item.quantity).toFixed(2)}
                      </td>
                      <td className="p-3 align-middle text-center">
                        <button
                          onClick={() => onRemove(item.productId, item.variantId)}
                          className="text-gray-300 hover:text-red-500 transition-colors p-1"
                          title="Remove Item"
                        >
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bill Summary */}
            <div className="border-t border-gray-200 bg-gray-50 p-4 space-y-2 flex-none">
              <div className="flex justify-between text-gray-600 text-sm">
                <span>Subtotal:</span>
                <span className="font-medium">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600 text-sm">
                <span>Tax (10%):</span>
                <span className="font-medium">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-blue-600 pt-2 border-t border-gray-200 mt-2">
                <span>Total:</span>
                <span>${total.toFixed(2)}</span>
              </div>

              {/* Checkout Button */}
              <button
                onClick={onCheckout}
                className="w-full mt-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-3 rounded-lg transition-all duration-300 shadow hover:shadow-lg active:scale-95 flex justify-center items-center gap-2"
              >
                <i className="fas fa-credit-card"></i>
                Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};