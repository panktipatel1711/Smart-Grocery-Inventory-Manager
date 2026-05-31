import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';

const ShoppingList = () => {
  const [procurementItems, setProcurementItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useContext(AuthContext);

  useEffect(() => {
    compileShoppingManifest();
  }, []);

  const compileShoppingManifest = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/dashboard/summary', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Error running analytical digest telemetry pipelines hooks');

      // Map low stock indicators dynamically to actionable purchase items
      const baselineManifest = data.alerts.lowStockItems.map(item => ({
        _id: item._id,
        name: item.name,
        category: item.category,
        currentStock: item.quantity,
        targetBuyQty: Math.max(1, item.minStockLevel * 2 - item.quantity),
        unit: item.unit,
        acquiredCheckedStatus: false
      }));
      setProcurementItems(baselineManifest);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleAcquisitionRowMarkerCheck = (id) => {
    setProcurementItems(procurementItems.map(item => 
      item._id === id ? { ...item, acquiredCheckedStatus: !item.acquiredCheckedStatus } : item
    ));
  };

  return (
    <Layout>
      <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Automated Procurement Shopping Sheet</h2>
      <p className="text-slate-500 font-medium mb-8">This shopping manifest generates automatically based on items that have dropped below your specified minimum stock levels.</p>

      {loading ? (
        <div className="text-center font-bold text-slate-400 py-12">Compiling Shopping Sheet Manifests Metrics...</div>
      ) : error ? (
        <div className="bg-red-50 p-4 border border-red-200 text-red-700 rounded-xl text-sm">{error}</div>
      ) : procurementItems.length === 0 ? (
        <div className="bg-emerald-50 text-emerald-800 p-8 border border-emerald-200 rounded-2xl font-bold text-center">
          🎉 All inventory levels are fully optimal! No restocking is currently required.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200">
            <span className="text-xs font-black text-slate-400 uppercase tracking-wider">Suggested Operational Purchase Orders Order Manifest</span>
          </div>
          <div className="divide-y divide-slate-100">
            {procurementItems.map(item => (
              <div key={item._id} className={`flex items-center justify-between p-4 transition duration-150 ${item.acquiredCheckedStatus ? 'bg-slate-50 opacity-50' : 'hover:bg-slate-50/50'}`}>
                <div className="flex items-center space-x-4">
                  <input type="checkbox" checked={item.acquiredCheckedStatus} onChange={() => toggleAcquisitionRowMarkerCheck(item._id)} className="h-5 w-5 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 transition cursor-pointer" />
                  <div>
                    <span className={`font-bold text-base block ${item.acquiredCheckedStatus ? 'line-through text-slate-400' : 'text-slate-800'}`}>{item.name}</span>
                    <span className="text-xs text-slate-400 font-semibold">{item.category} &bull; Available Balance: {item.currentStock} {item.unit}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-block px-3 py-1.5 bg-indigo-50 text-indigo-700 font-mono font-bold text-sm rounded-xl border border-indigo-100">
                    Order: +{item.targetBuyQty} {item.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default ShoppingList;