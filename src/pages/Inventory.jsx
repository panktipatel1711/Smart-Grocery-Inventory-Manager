import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';

const CATEGORIES = ['Fruits & Vegetables', 'Dairy & Eggs', 'Bakery', 'Meat & Seafood', 'Pantry Staples', 'Beverages', 'Snacks', 'Household & Personal Care', 'Other'];
const UNITS = ['pcs', 'kg', 'g', 'lbs', 'liters', 'ml', 'packs', 'bottles', 'cans'];

const Inventory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  
  // Modal operations states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentItemId, setCurrentItemId] = useState(null);
  const [formInput, setFormInput] = useState({ name: '', category: 'Pantry Staples', quantity: 0, unit: 'pcs', minStockLevel: 2, expiryDate: '' });

  const { token } = useContext(AuthContext);

  useEffect(() => {
    fetchStorehouseCatalog();
  }, [search, selectedCategory]);

  const fetchStorehouseCatalog = async () => {
    try {
      let endpointURL = `http://localhost:5000/api/items?search=${search}`;
      if (selectedCategory) endpointURL += `&category=${encodeURIComponent(selectedCategory)}`;

      const response = await fetch(endpointURL, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Error extracting item documents');
      setItems(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFieldMutation = (e) => setFormInput({ ...formInput, [e.target.name]: e.target.value });

  const openCreationContextModal = () => {
    setFormInput({ name: '', category: 'Pantry Staples', quantity: 0, unit: 'pcs', minStockLevel: 2, expiryDate: '' });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const openModificationContextModal = (item) => {
    setFormInput({
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      minStockLevel: item.minStockLevel,
      expiryDate: item.expiryDate ? new Date(item.expiryDate).toISOString().split('T')[0] : ''
    });
    setCurrentItemId(item._id);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const executeFormSubmission = async (e) => {
    e.preventDefault();
    try {
      const urlTarget = isEditing ? `http://localhost:5000/api/items/${currentItemId}` : 'http://localhost:5000/api/items';
      const requestMethodType = isEditing ? 'PUT' : 'POST';

      const response = await fetch(urlTarget, {
        method: requestMethodType,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formInput)
      });

      if (!response.ok) {
        const errorPayload = await response.json();
        throw new Error(errorPayload.message || 'Mutation sequence engine processing error');
      }

      setIsModalOpen(false);
      fetchStorehouseCatalog();
    } catch (err) {
      alert(err.message);
    }
  };

  const adjustQuantityAtoms = async (id, currentVal, directionMultiplier) => {
    const updatedValue = currentVal + directionMultiplier;
    if (updatedValue < 0) return;

    try {
      const response = await fetch(`http://localhost:5000/api/items/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ quantity: updatedValue })
      });
      if (!response.ok) throw new Error('Failed to update inventory quantity metrics');
      
      // Inline state sync patch optimization loop 
      setItems(items.map(item => item._id === id ? { ...item, quantity: updatedValue } : item));
    } catch (err) {
      alert(err.message);
    }
  };

  const purgeItemDocumentEntry = async (id) => {
    if (!window.confirm("Execute atomic destructive deletion sequence context targeting selected record item instance pointer?")) return;
    try {
      const response = await fetch(`http://localhost:5000/api/items/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Deletion execution failure returned by API tier routing context');
      setItems(items.filter(item => item._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Storehouse Structural Catalog</h2>
          <p className="text-slate-500 font-medium">Provision, inspect, or mutate current physical baseline storage values arrays</p>
        </div>
        <button onClick={openCreationContextModal} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-3 rounded-xl shadow-md transition duration-150 flex items-center space-x-2 self-start sm:self-center">
          <span>➕ Provision Asset (Add Item)</span>
        </button>
      </div>

      {/* Query Filter Control Ribbon Elements Container Frame */}
      <div className="bg-white p-4 border border-slate-200 rounded-2xl shadow-sm mb-6 flex flex-col md:flex-row gap-4">
        <input type="text" placeholder="Search catalog elements regex parameter maps..." value={search} onChange={(e) => setSearch(e.target.value)} className="flex-1 px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
        <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="px-4 py-2 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none min-w-[200px]">
          <option value="">All Category Subgroups</option>
          {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>
      </div>

      {/* Primary Data Array Grid Data Table Mapping Interface Block */}
      {loading ? (
        <div className="text-center font-semibold text-slate-400 py-12">Parsing Collection Vectors...</div>
      ) : items.length === 0 ? (
        <div className="bg-white text-center py-16 border border-dashed border-slate-300 rounded-2xl font-medium text-slate-400">Empty vector sets matched tracking targets filters maps. Add your first item.</div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
                  <th className="p-4">Item Catalog Label</th>
                  <th className="p-4">Structural Division Category</th>
                  <th className="p-4 text-center">Quantities Level Balance Metric</th>
                  <th className="p-4">Critical Threshold Level</th>
                  <th className="p-4">Dynamic Expiry Epoch</th>
                  <th className="p-4 text-right">Context Operational Mutator Vectors</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm font-medium text-slate-700">
                {items.map(item => {
                  const isLowStock = item.quantity <= item.minStockLevel;
                  return (
                    <tr key={item._id} className="hover:bg-slate-50/80 transition duration-150">
                      <td className="p-4">
                        <div className="font-bold text-slate-900">{item.name}</div>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-semibold">{item.category}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center space-x-3">
                          <button onClick={() => adjustQuantityAtoms(item._id, item.quantity, -1)} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center justify-center transition border border-slate-200">-</button>
                          <span className={`w-14 text-center font-mono font-bold text-base ${isLowStock ? 'text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200' : 'text-slate-800'}`}>
                            {item.quantity} <span className="text-xs font-medium text-slate-400">{item.unit}</span>
                          </span>
                          <button onClick={() => adjustQuantityAtoms(item._id, item.quantity, 1)} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center justify-center transition border border-slate-200">+</button>
                        </div>
                      </td>
                      <td className="p-4 text-center text-slate-500 font-mono font-semibold">&le; {item.minStockLevel} {item.unit}</td>
                      <td className="p-4">
                        {item.expiryDate ? (
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${new Date(item.expiryDate) < new Date() ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                            {new Date(item.expiryDate).toLocaleDateString()}
                          </span>
                        ) : <span className="text-slate-300 font-normal italic text-xs">No degradation marker</span>}
                      </td>
                      <td className="p-4 text-right space-x-2 whitespace-nowrap">
                        <button onClick={() => openModificationContextModal(item)} className="text-indigo-600 hover:text-indigo-900 font-bold px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition">Edit</button>
                        <button onClick={() => purgeItemDocumentEntry(item._id)} className="text-red-600 hover:text-red-900 font-bold px-3 py-1.5 rounded-lg hover:bg-red-50 transition">Purge</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Declarative Modals Multi-Context Panel Node Wrapper */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-slideUp">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-900">{isEditing ? 'Modify Target Catalog Matrix Document' : 'Provision Structural Inventory Object Asset'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold text-xl">&times;</button>
            </div>
            <form onSubmit={executeFormSubmission} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Asset Target String Entry Label</label>
                <input type="text" name="name" required value={formInput.name} onChange={handleFieldMutation} className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none" placeholder="e.g. Organic Almond Milk" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Structural Classification Division Group</label>
                  <select name="category" value={formInput.category} onChange={handleFieldMutation} className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Standard Counting System Unit</label>
                  <select name="unit" value={formInput.unit} onChange={handleFieldMutation} className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                    {UNITS.map(unit => <option key={unit} value={unit}>{unit}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Initial On-Hand Metrics Balance</label>
                  <input type="number" name="quantity" required min="0" value={formInput.quantity} onChange={handleFieldMutation} className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Stockout Fault Interceptor Boundary</label>
                  <input type="number" name="minStockLevel" required min="0" value={formInput.minStockLevel} onChange={handleFieldMutation} className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Degradation Limit Target Expiry Date</label>
                <input type="date" name="expiryDate" value={formInput.expiryDate} onChange={handleFieldMutation} className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2.5 border border-slate-300 rounded-xl text-slate-700 font-bold hover:bg-slate-50 transition">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-md transition">Commit Document Mutation Map</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Inventory;