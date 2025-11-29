import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Save, X, Upload, FileText, Package, Tag, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Form States
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState({ id: '', name: '', price: 0, stock: 0, category: '' });
  const [currentPromo, setCurrentPromo] = useState({ category: '', promo_text: '', active: true });
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === 'products') {
        const res = await axios.get('http://localhost:8080/admin/products');
        setProducts(res.data);
      } else if (activeTab === 'promotions') {
        const res = await axios.get('http://localhost:8080/admin/promotions');
        setPromotions(res.data);
      }
    } catch (err) {
      setError('Failed to fetch data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --- Product Handlers ---
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await axios.put(`http://localhost:8080/admin/products/${currentProduct.id}`, currentProduct);
      } else {
        await axios.post('http://localhost:8080/admin/products', currentProduct);
      }
      fetchData();
      setCurrentProduct({ id: '', name: '', price: 0, stock: 0, category: '' });
      setIsEditing(false);
    } catch (err) {
      alert('Error saving product: ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await axios.delete(`http://localhost:8080/admin/products/${id}`);
      fetchData();
    } catch (err) {
      alert('Error deleting product');
    }
  };

  // --- Promo Handlers ---
  const handleSavePromo = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await axios.put(`http://localhost:8080/admin/promotions/${currentPromo.id}`, currentPromo);
      } else {
        await axios.post('http://localhost:8080/admin/promotions', currentPromo);
      }
      fetchData();
      setCurrentPromo({ category: '', promo_text: '', active: true });
      setIsEditing(false);
    } catch (err) {
      alert('Error saving promotion');
    }
  };

  const handleDeletePromo = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await axios.delete(`http://localhost:8080/admin/promotions/${id}`);
      fetchData();
    } catch (err) {
      alert('Error deleting promotion');
    }
  };

  // --- Knowledge Base Handler ---
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;

    const formData = new FormData();
    formData.append('file', uploadFile);

    setUploadStatus('Uploading...');
    try {
      const res = await axios.post('http://localhost:8080/knowledge/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadStatus('Success: ' + res.data.message);
      setUploadFile(null);
    } catch (err) {
      setUploadStatus('Error: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 p-6 overflow-y-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
        <p className="text-gray-500">Manage your products, promotions, and knowledge base.</p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('products')}
          className={`pb-2 px-4 flex items-center gap-2 ${activeTab === 'products' ? 'border-b-2 border-blue-600 text-blue-600 font-medium' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <Package size={18} /> Products
        </button>
        <button
          onClick={() => setActiveTab('promotions')}
          className={`pb-2 px-4 flex items-center gap-2 ${activeTab === 'promotions' ? 'border-b-2 border-blue-600 text-blue-600 font-medium' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <Tag size={18} /> Promotions
        </button>
        <button
          onClick={() => setActiveTab('knowledge')}
          className={`pb-2 px-4 flex items-center gap-2 ${activeTab === 'knowledge' ? 'border-b-2 border-blue-600 text-blue-600 font-medium' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <Database size={18} /> Knowledge Base
        </button>
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 min-h-[500px]">
        {loading && <div className="text-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div></div>}
        
        {!loading && activeTab === 'products' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Product List</h2>
              <button 
                onClick={() => { setIsEditing(false); setCurrentProduct({ id: '', name: '', price: 0, stock: 0, category: '' }); }}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
              >
                <Plus size={18} /> Add Product
              </button>
            </div>

            {/* Product Form */}
            <div className="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-200">
              <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ID (Unique)</label>
                  <input 
                    type="text" 
                    value={currentProduct.id} 
                    onChange={e => setCurrentProduct({...currentProduct, id: e.target.value})}
                    disabled={isEditing}
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-200"
                    placeholder="e.g. laptop_x1"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input 
                    type="text" 
                    value={currentProduct.name} 
                    onChange={e => setCurrentProduct({...currentProduct, name: e.target.value})}
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Product Name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                  <input 
                    type="number" 
                    value={currentProduct.price} 
                    onChange={e => setCurrentProduct({...currentProduct, price: parseFloat(e.target.value)})}
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
                  <input 
                    type="number" 
                    value={currentProduct.stock} 
                    onChange={e => setCurrentProduct({...currentProduct, stock: parseInt(e.target.value)})}
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <input 
                    type="text" 
                    value={currentProduct.category} 
                    onChange={e => setCurrentProduct({...currentProduct, category: e.target.value})}
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Category"
                  />
                </div>
                <div className="lg:col-span-5 flex justify-end gap-2 mt-2">
                  {isEditing && (
                    <button 
                      type="button" 
                      onClick={() => { setIsEditing(false); setCurrentProduct({ id: '', name: '', price: 0, stock: 0, category: '' }); }}
                      className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded"
                    >
                      Cancel
                    </button>
                  )}
                  <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 flex items-center gap-2">
                    <Save size={18} /> {isEditing ? 'Update' : 'Save'}
                  </button>
                </div>
              </form>
            </div>

            {/* Product Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100 text-gray-600 uppercase text-sm">
                    <th className="p-3 border-b">ID</th>
                    <th className="p-3 border-b">Name</th>
                    <th className="p-3 border-b">Price</th>
                    <th className="p-3 border-b">Stock</th>
                    <th className="p-3 border-b">Category</th>
                    <th className="p-3 border-b text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => (
                    <tr key={product.id} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-medium">{product.id}</td>
                      <td className="p-3">{product.name}</td>
                      <td className="p-3">Rp {product.price.toLocaleString()}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded text-xs ${product.stock > 10 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="p-3 text-gray-500">{product.category}</td>
                      <td className="p-3 text-right space-x-2">
                        <button 
                          onClick={() => { setIsEditing(true); setCurrentProduct(product); }}
                          className="text-blue-600 hover:bg-blue-50 p-1 rounded"
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => handleDeleteProduct(product.id)}
                          className="text-red-600 hover:bg-red-50 p-1 rounded"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && activeTab === 'promotions' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Active Promotions</h2>
              <button 
                onClick={() => { setIsEditing(false); setCurrentPromo({ category: '', promo_text: '', active: true }); }}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
              >
                <Plus size={18} /> Add Promo
              </button>
            </div>

            {/* Promo Form */}
            <div className="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-200">
              <form onSubmit={handleSavePromo} className="grid grid-cols-1 gap-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <input 
                      type="text" 
                      value={currentPromo.category} 
                      onChange={e => setCurrentPromo({...currentPromo, category: e.target.value})}
                      className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="e.g. electronics"
                      required
                    />
                  </div>
                  <div className="flex items-center pt-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={currentPromo.active} 
                        onChange={e => setCurrentPromo({...currentPromo, active: e.target.checked})}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="text-sm font-medium text-gray-700">Active Status</span>
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Promo Text</label>
                  <textarea 
                    value={currentPromo.promo_text} 
                    onChange={e => setCurrentPromo({...currentPromo, promo_text: e.target.value})}
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    rows="2"
                    placeholder="Describe the promotion..."
                    required
                  />
                </div>
                <div className="flex justify-end gap-2">
                  {isEditing && (
                    <button 
                      type="button" 
                      onClick={() => { setIsEditing(false); setCurrentPromo({ category: '', promo_text: '', active: true }); }}
                      className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded"
                    >
                      Cancel
                    </button>
                  )}
                  <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 flex items-center gap-2">
                    <Save size={18} /> {isEditing ? 'Update' : 'Save'}
                  </button>
                </div>
              </form>
            </div>

            {/* Promo Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100 text-gray-600 uppercase text-sm">
                    <th className="p-3 border-b">Category</th>
                    <th className="p-3 border-b">Promo Text</th>
                    <th className="p-3 border-b">Status</th>
                    <th className="p-3 border-b text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {promotions.map(promo => (
                    <tr key={promo.id} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-medium capitalize">{promo.category}</td>
                      <td className="p-3">{promo.promo_text}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded text-xs ${promo.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                          {promo.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        <button 
                          onClick={() => { setIsEditing(true); setCurrentPromo(promo); }}
                          className="text-blue-600 hover:bg-blue-50 p-1 rounded"
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => handleDeletePromo(promo.id)}
                          className="text-red-600 hover:bg-red-50 p-1 rounded"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && activeTab === 'knowledge' && (
          <div className="max-w-2xl mx-auto text-center py-10">
            <div className="bg-blue-50 p-8 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center text-blue-600">
              <Upload size={48} />
            </div>
            <h2 className="text-2xl font-bold mb-2">Upload Knowledge Base</h2>
            <p className="text-gray-500 mb-8">Upload PDF or Text files to train the AI Agent (RAG).</p>

            <form onSubmit={handleUpload} className="space-y-6">
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 hover:border-blue-500 transition bg-gray-50">
                <input 
                  type="file" 
                  onChange={e => setUploadFile(e.target.files[0])}
                  className="w-full text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  accept=".pdf,.txt,.md"
                />
              </div>
              
              <button 
                type="submit" 
                disabled={!uploadFile}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed w-full transition"
              >
                Upload Document
              </button>
            </form>

            {uploadStatus && (
              <div className={`mt-6 p-4 rounded-lg ${uploadStatus.includes('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                {uploadStatus}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;
