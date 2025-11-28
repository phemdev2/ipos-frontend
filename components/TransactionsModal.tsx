import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';

interface TransactionsModalProps {
  transactions: Transaction[];
  onClose: () => void;
}

export const TransactionsModal: React.FC<TransactionsModalProps> = ({ transactions, onClose }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const stats = useMemo(() => {
    const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
    const totalOrders = transactions.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    // Calculate today's sales
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todaySales = transactions
        .filter(t => t.timestamp >= startOfDay.getTime())
        .reduce((sum, t) => sum + t.total, 0);

    return { totalRevenue, totalOrders, avgOrderValue, todaySales };
  }, [transactions]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[60] animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gray-800 text-white p-6 flex justify-between items-center flex-none">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <i className="fas fa-history text-blue-400"></i>
            Transaction History
          </h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <i className="fas fa-times text-2xl"></i>
          </button>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 border-b flex-none">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <p className="text-xs text-gray-500 uppercase font-bold">Total Revenue</p>
            <p className="text-xl font-bold text-blue-600">${stats.totalRevenue.toFixed(2)}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
             <p className="text-xs text-gray-500 uppercase font-bold">Today's Sales</p>
             <p className="text-xl font-bold text-green-600">${stats.todaySales.toFixed(2)}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <p className="text-xs text-gray-500 uppercase font-bold">Total Orders</p>
            <p className="text-xl font-bold text-gray-800">{stats.totalOrders}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <p className="text-xs text-gray-500 uppercase font-bold">Avg. Value</p>
            <p className="text-xl font-bold text-purple-600">${stats.avgOrderValue.toFixed(2)}</p>
          </div>
        </div>

        {/* Transactions List */}
        <div className="flex-1 overflow-auto bg-white custom-scrollbar">
          {transactions.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <i className="fas fa-receipt text-6xl mb-4 opacity-20"></i>
              <p>No transactions recorded yet.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-100 text-gray-600 text-xs uppercase sticky top-0 z-10">
                <tr>
                  <th className="p-4 font-semibold">Time</th>
                  <th className="p-4 font-semibold">ID</th>
                  <th className="p-4 font-semibold text-center">Items</th>
                  <th className="p-4 font-semibold">Payment</th>
                  <th className="p-4 font-semibold text-right">Total</th>
                  <th className="p-4 font-semibold w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {transactions.map((t) => (
                  <React.Fragment key={t.id}>
                    <tr 
                        className={`hover:bg-blue-50 transition-colors cursor-pointer ${expandedId === t.id ? 'bg-blue-50' : ''}`}
                        onClick={() => toggleExpand(t.id)}
                    >
                      <td className="p-4 text-gray-600">
                        {new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        <div className="text-xs text-gray-400">{new Date(t.timestamp).toLocaleDateString()}</div>
                      </td>
                      <td className="p-4 font-mono text-xs text-gray-500">#{t.id.slice(-6)}</td>
                      <td className="p-4 text-center">
                        <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded-full text-xs font-bold">
                            {t.items.reduce((sum, i) => sum + i.quantity, 0)}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold border ${
                            t.paymentMethod === 'Cash' ? 'bg-green-100 text-green-700 border-green-200' :
                            t.paymentMethod === 'POS' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                            'bg-purple-100 text-purple-700 border-purple-200'
                        }`}>
                            {t.paymentMethod}
                        </span>
                      </td>
                      <td className="p-4 text-right font-bold text-gray-800">${t.total.toFixed(2)}</td>
                      <td className="p-4 text-center text-gray-400">
                        <i className={`fas fa-chevron-${expandedId === t.id ? 'up' : 'down'}`}></i>
                      </td>
                    </tr>
                    {expandedId === t.id && (
                        <tr className="bg-gray-50">
                            <td colSpan={6} className="p-4 shadow-inner">
                                <div className="max-w-2xl mx-auto bg-white rounded border border-gray-200 p-4">
                                    <h4 className="font-bold text-gray-800 mb-3 text-xs uppercase tracking-wider border-b pb-2">Order Details</h4>
                                    <ul className="space-y-2 mb-4">
                                        {t.items.map((item, idx) => (
                                            <li key={idx} className="flex justify-between text-sm">
                                                <span>
                                                    <span className="font-bold mr-2">{item.quantity}x</span>
                                                    {item.name} ({item.variantName})
                                                </span>
                                                <span className="text-gray-600">${(item.price * item.quantity).toFixed(2)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="flex justify-end gap-6 text-sm border-t pt-3">
                                        <div className="text-gray-500">Subtotal: ${t.subtotal.toFixed(2)}</div>
                                        <div className="text-gray-500">Tax: ${t.tax.toFixed(2)}</div>
                                        <div className="font-bold text-gray-800">Total: ${t.total.toFixed(2)}</div>
                                    </div>
                                </div>
                            </td>
                        </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          )}
        </div>
        
        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 flex justify-end">
             <button onClick={onClose} className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold rounded-lg transition-colors">
                 Close
             </button>
        </div>
      </div>
    </div>
  );
};