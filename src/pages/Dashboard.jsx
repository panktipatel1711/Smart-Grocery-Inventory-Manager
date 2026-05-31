import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';

const Dashboard = () => {
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useContext(AuthContext);

  useEffect(() => {
    fetchMetricsSummary();
  }, []);

  const fetchMetricsSummary = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/dashboard/summary', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Analytical stream synchronization breakdown');
      setSummaryData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Layout><div className="text-center font-bold text-xl text-indigo-900 mt-20">Synchronizing Analytics Pipelines...</div></Layout>;
  if (error) return <Layout><div className="bg-red-100 p-6 rounded-lg text-red-800 font-semibold max-w-xl mx-auto mt-10">Telemetry Exception Error Trace: {error}</div></Layout>;

  const { summary, alerts } = summaryData;

  return (
    <Layout>
      <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">System Control Matrix Overview</h2>
      <p className="text-slate-500 mb-8 font-medium">Real-time telemetry dashboard for kitchen inventory</p>

      {/* Numerical Performance Array Telemetry Grid Block */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm flex flex-col">
          <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">Active Inventory SKUs</span>
          <span className="text-4xl font-extrabold text-indigo-600 mt-2">{summary.totalItemsCount}</span>
        </div>
        <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm flex flex-col">
          <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">Stockout Fault Risks</span>
          <span className="text-4xl font-extrabold text-amber-500 mt-2">{summary.lowStockCount}</span>
        </div>
        <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm flex flex-col">
          <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">Absolute Spoilage Drops</span>
          <span className="text-4xl font-extrabold text-red-600 mt-2">{summary.expiredCount}</span>
        </div>
        <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm flex flex-col">
          <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">Imminent Expiry Warning Triggers</span>
          <span className="text-4xl font-extrabold text-orange-500 mt-2">{summary.expiringSoonCount}</span>
        </div>
      </div>

      {/* Critical Alert Resolution Interfaces */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Depleted Critical Low Stock Arrays Wrapper */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center space-x-2">
            <span className="text-amber-500 font-xl">⚠️</span>
            <span>Triggered Depletion Warnings (Low Stock)</span>
          </h3>
          <div className="mt-4 space-y-3 max-h-72 overflow-y-auto">
            {alerts.lowStockItems.length === 0 ? (
              <p className="text-sm text-slate-400 italic">Inventory levels fully nominal across active parameters.</p>
            ) : (
              alerts.lowStockItems.map(item => (
                <div key={item._id} className="flex justify-between items-center p-3 bg-amber-50/60 border border-amber-100 rounded-xl">
                  <span className="font-semibold text-slate-800 text-sm">{item.name}</span>
                  <span className="text-xs font-medium px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full">
                    Current Logged Balance: {item.quantity} {item.unit} (Alert Set @: {item.minStockLevel})
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Dynamic Lifespan Threshold Expiry Interceptor Panel */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
          <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center space-x-2">
            <span className="text-red-500 font-xl">🚨</span>
            <span>Spoilage Fault Alerts & Expirations</span>
          </h3>
          <div className="mt-4 space-y-3 max-h-72 overflow-y-auto">
            {alerts.expiredItems.length === 0 && alerts.expiringSoonItems.length === 0 ? (
              <p className="text-sm text-slate-400 italic">No asset biological degradation paths logged inside system matrices.</p>
            ) : (
              <>
                {alerts.expiredItems.map(item => (
                  <div key={item._id} className="flex justify-between items-center p-3 bg-red-50 border border-red-100 rounded-xl">
                    <span className="font-semibold text-slate-800 text-sm">{item.name}</span>
                    <span className="text-xs font-bold px-2.5 py-1 bg-red-600 text-white rounded-full uppercase">
                      Expired Out Date Point
                    </span>
                  </div>
                ))}
                {alerts.expiringSoonItems.map(item => (
                  <div key={item._id} className="flex justify-between items-center p-3 bg-orange-50 border border-orange-100 rounded-xl">
                    <span className="font-semibold text-slate-800 text-sm">{item.name}</span>
                    <span className="text-xs font-semibold px-2.5 py-1 bg-orange-400 text-white rounded-full">
                      Spoilage Phase Imminent (&lt;3 Days)
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;