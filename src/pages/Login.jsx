import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFormSubmission = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const resData = await response.json();

      if (!response.ok) throw new Error(resData.message || 'Credential validation sequence failed out');

      login(resData.user, resData.token);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }

  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-200">
        <h2 className="text-3xl font-extrabold text-slate-900 text-center mb-2">Security Verification Gateway</h2>
        <p className="text-center text-slate-500 mb-6">Inject credential profiles arrays</p>
        
        {error && <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded mb-4 text-sm">{error}</div>}
        
        <form onSubmit={handleFormSubmission} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Identity Vector Account Email Address</label>
            <input type="email" name="email" required value={formData.email} onChange={handleInputChange} className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none" placeholder="operator@domain.com" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Access Authorization Passphrase Verification Key</label>
            <input type="password" name="password" required value={formData.password} onChange={handleInputChange} className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none" placeholder="••••••••" />
          </div>
          <button type="submit" disabled={submitting} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg shadow-lg transition duration-150 disabled:opacity-50">
            {submitting ? 'Verifying Context Signature...' : 'Trigger Gateway Authentication Pipeline'}
          </button>
        </form>
        <div className="mt-6 text-center text-sm text-slate-600">
          Lacking persistent infrastructure entry nodes? <Link to="/register" className="text-indigo-600 font-semibold hover:underline">Provision New Profile Workspace Container (Register)</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;