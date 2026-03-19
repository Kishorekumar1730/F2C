import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api, Product, Order } from '../lib/api';
import { Plus, LogOut, Package, Trash2, Sprout, Image as ImageIcon, IndianRupee, Loader2, ShoppingCart, CheckCircle, Clock, XCircle } from 'lucide-react';
import { SuccessModal } from '../components/SuccessModal';
import { ConfirmModal } from '../components/ConfirmModal';

export function FarmerDashboard() {
  const { profile, signOut } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<'inventory' | 'orders'>('inventory');
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [successModalData, setSuccessModalData] = useState<{isOpen: boolean, title: string, message: string, withEffects?: boolean, confirmText?: string}>({ 
    isOpen: false, title: '', message: '', withEffects: false, confirmText: 'Continue'
  });
  const [confirmModalData, setConfirmModalData] = useState<{
    isOpen: boolean, 
    type: 'complete_order' | 'delete_product' | null, 
    id: string | null,
    title: string,
    message: string,
    confirmText: string,
    confirmColor: 'info' | 'danger'
  }>({ 
    isOpen: false, 
    type: null, 
    id: null,
    title: '',
    message: '',
    confirmText: 'Confirm',
    confirmColor: 'info'
  });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    quantity: '',
    unit: 'kg',
  });

  useEffect(() => {
    loadProducts();
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadProducts() {
    try {
      const data = await api.products.getFarmerProducts();
      setProducts(data || []);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      if (activeTab === 'inventory') setLoading(false);
    }
  }

  async function loadOrders() {
    try {
      const data = await api.orders.getFarmerOrders();
      setOrders(data || []);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleMarkComplete(orderId: string) {
    setConfirmModalData({ 
      isOpen: true, 
      type: 'complete_order', 
      id: orderId,
      title: 'Complete Order?',
      message: 'Mark this order as securely delivered / completed? This cannot be undone.',
      confirmText: 'Yes, Completed',
      confirmColor: 'info'
    });
  }

  async function onConfirmAction() {
    const { type, id } = confirmModalData;
    if (!type || !id) return;
    
    try {
      if (type === 'complete_order') {
        await api.orders.complete(id);
        setSuccessModalData({
          isOpen: true,
          title: 'Order Completed',
          message: `Order #${id.slice(0, 8)} has been successfully fulfilled.`,
          withEffects: false,
          confirmText: 'Done!'
        });
        loadOrders();
      } else if (type === 'delete_product') {
        await api.products.delete(id);
        loadProducts();
      }
    } catch (error) {
      console.error('Error completing order:', error);
      alert('Failed to update order status');
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    try {
      let publicImageUrl = null;
      if (imageFile) {
        const uploadRes = await api.upload.image(imageFile);
        publicImageUrl = uploadRes.url;
      }

      await api.products.add({
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
        unit: formData.unit,
        image_url: publicImageUrl,
      });

      setSuccessModalData({
        isOpen: true,
        title: 'Produce Published!',
        message: `${formData.name} is now successfully listed in the marketplace and ready for consumers.`,
        withEffects: false,
        confirmText: 'Awesome!'
      });

      setFormData({
        name: '',
        description: '',
        price: '',
        quantity: '',
        unit: 'kg',
      });
      setImageFile(null);
      setImagePreview(null);
      setShowAddForm(false);
      loadProducts();
    } catch (error: any) {
      console.error('Error adding product:', error);
      alert(`Failed to add product: ${error?.message || 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteProduct(productId: string) {
    setConfirmModalData({
      isOpen: true,
      type: 'delete_product',
      id: productId,
      title: 'Delete Product?',
      message: 'Are you sure you want to permanently remove this product from your inventory?',
      confirmText: 'Yes, Delete',
      confirmColor: 'danger'
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 relative overflow-hidden font-sans">
      <SuccessModal 
        isOpen={successModalData.isOpen}
        onClose={() => setSuccessModalData({ ...successModalData, isOpen: false })}
        title={successModalData.title}
        message={successModalData.message}
        withSoundAndConfetti={successModalData.withEffects}
        confirmText={successModalData.confirmText}
      />
      <ConfirmModal
        isOpen={confirmModalData.isOpen}
        title={confirmModalData.title}
        message={confirmModalData.message}
        confirmText={confirmModalData.confirmText}
        cancelText="Not Now"
        type={confirmModalData.confirmColor}
        onClose={() => setConfirmModalData(prev => ({ ...prev, isOpen: false, id: null, type: null }))}
        onConfirm={onConfirmAction}
      />
      {/* Decorative background blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-green-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-32 left-1/2 w-96 h-96 bg-teal-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 border-b border-white/50 shadow-[0_4px_30px_rgba(0,0,0,0.05)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 sm:h-20">
            <div className="flex items-center group cursor-pointer">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/30 mr-3 sm:mr-4 transform transition-all duration-300 group-hover:scale-105 group-hover:shadow-green-500/50 group-hover:rotate-3">
                <Sprout className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-green-700 to-emerald-700 tracking-tight">
                  Farmer Hub
                </h1>
                <p className="text-xs sm:text-sm font-medium text-gray-500">Welcome, {profile?.full_name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <button
                onClick={() => setActiveTab('inventory')}
                className={`flex items-center gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl transition-all duration-300 font-medium ${activeTab === 'inventory' ? 'bg-green-100 text-green-700 shadow-sm border border-green-200' : 'bg-white/50 hover:bg-white/80 border border-white/50 text-gray-600'}`}
              >
                <Package className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Inventory</span>
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`flex items-center gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl transition-all duration-300 font-medium ${activeTab === 'orders' ? 'bg-indigo-100 text-indigo-700 shadow-sm border border-indigo-200' : 'bg-white/50 hover:bg-white/80 border border-white/50 text-gray-600'}`}
              >
                <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Orders</span>
                {orders.filter(o => o.status === 'pending').length > 0 && (
                  <span className="bg-red-500 text-white px-1.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold shadow-sm">{orders.filter(o => o.status === 'pending').length}</span>
                )}
              </button>
              <div className="w-px h-6 sm:h-8 bg-gray-200 mx-0.5 sm:mx-1 hidden sm:block"></div>
              <button
                onClick={signOut}
                className="flex items-center gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-white/50 hover:bg-red-50 hover:text-red-600 hover:border-red-100 border border-white/50 shadow-sm hover:shadow-md transition-all duration-300 text-gray-600 font-medium group"
              >
                <LogOut className="w-4 h-4 sm:w-5 sm:h-5 group-hover:text-red-500 transition-colors" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 relative z-10">
        {activeTab === 'inventory' ? (
          <>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
              <Package className="w-6 h-6 sm:w-8 sm:h-8 text-emerald-600" />
              My Inventory
            </h2>
            <p className="text-gray-500 sm:text-gray-600 font-medium text-base sm:text-lg">Manage your produce and reach consumers directly.</p>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className={`flex items-center gap-2 px-4 py-2.5 sm:px-6 sm:py-3 rounded-xl font-bold transition-all duration-300 shadow-lg group text-sm sm:text-base ${
              showAddForm 
              ? 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:shadow-xl hover:-translate-y-0.5' 
              : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-green-500/30 hover:shadow-green-500/50 hover:shadow-xl hover:-translate-y-1'
            }`}
          >
            <Plus className={`w-5 h-5 transition-transform duration-300 ${showAddForm ? 'rotate-45' : 'group-hover:scale-110'}`} />
            {showAddForm ? 'Close Form' : 'Add Produce'}
          </button>
        </div>

        {showAddForm && (
          <div className="animate-in fade-in slide-in-from-top-4 duration-500 mb-8 sm:mb-10">
            <div className="bg-white/60 backdrop-blur-xl rounded-[1.5rem] sm:rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-white/80 p-5 sm:p-8">
              <div className="flex items-center gap-2 sm:gap-3 mb-5 sm:mb-8">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-100 rounded-xl sm:rounded-2xl flex items-center justify-center">
                   <Sprout className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900">List New Produce</h3>
                  <p className="text-xs sm:text-sm text-gray-500 font-medium">Fill in the details to list your items on the market.</p>
                </div>
              </div>

              <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
                    Produce Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white shadow-inner transition-all placeholder-gray-400 font-medium"
                    placeholder="e.g. Fresh Organic Tomatoes"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
                    Product Image (Optional)
                  </label>
                  <div className="relative group overflow-hidden rounded-xl border-2 border-dashed border-emerald-200 hover:border-emerald-400 bg-white/50 backdrop-blur-sm transition-all text-center">
                    <input
                      type="file"
                      id="imageFile"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    
                    {imagePreview ? (
                      <div className="relative w-full h-24 object-cover">
                         <img src={imagePreview} alt="Preview" className="w-full h-24 object-cover object-center" />
                         <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-white font-medium text-sm">Change Image</span>
                         </div>
                      </div>
                    ) : (
                      <div className="py-4 px-4 flex flex-col items-center justify-center text-gray-500 group-hover:text-emerald-600 transition-colors">
                        <ImageIcon className="h-6 w-6 mb-1 opacity-70" />
                        <span className="text-sm font-medium">Click to upload</span>
                        <span className="text-xs opacity-70">JPG, PNG, WEBP</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
                    Description
                  </label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white shadow-inner transition-all placeholder-gray-400 font-medium resize-none"
                    placeholder="Describe your produce (harvest date, farming method, etc.)"
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                   <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
                        Price (per unit)
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                           <IndianRupee className="h-4 w-4 text-gray-500" />
                        </div>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={formData.price}
                          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white shadow-inner transition-all font-medium"
                          placeholder="0.00"
                        />
                      </div>
                   </div>
                   <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
                        Unit
                      </label>
                      <select
                        value={formData.unit}
                        onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                        className="w-full px-4 py-3 bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white shadow-inner transition-all font-medium appearance-none cursor-pointer"
                      >
                        <option value="kg">Kilograms (kg)</option>
                        <option value="lbs">Pounds (lbs)</option>
                        <option value="pieces">Pieces</option>
                        <option value="dozen">Dozen</option>
                        <option value="liters">Liters</option>
                      </select>
                   </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
                    Available Quantity
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="w-full px-4 py-3 bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white shadow-inner transition-all font-medium"
                    placeholder="How many are available?"
                  />
                </div>

                <div className="md:col-span-2 pt-4 flex gap-4 border-t border-gray-100/50 mt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-70 flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Plus className="w-5 h-5" />
                        List Produce
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="flex-1 bg-white/60 backdrop-blur-md text-gray-700 py-3.5 rounded-xl font-bold border border-gray-200/60 shadow-sm hover:bg-white hover:shadow-md transition-all duration-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-emerald-600 animate-spin mb-4" />
            <p className="text-emerald-700 font-medium animate-pulse">Loading your inventory...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white/50 backdrop-blur-xl rounded-[2rem] shadow-xl border border-white/60 p-16 text-center transform transition-all duration-500 hover:shadow-2xl">
            <div className="w-24 h-24 bg-gradient-to-br from-green-100 to-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <Package className="w-12 h-12 text-emerald-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Your inventory is empty</h3>
            <p className="text-gray-500 mb-8 max-w-sm mx-auto text-lg">Start by listing your first fresh produce to make it available to consumers.</p>
            <button
               onClick={() => setShowAddForm(true)}
               className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
               List First Item
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-8">
            {products.map((product) => (
              <div key={product.id} className="group flex flex-col bg-white/60 backdrop-blur-xl rounded-[1.5rem] sm:rounded-[2rem] border border-white/80 overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] hover:-translate-y-2 transition-all duration-300">
                <div className="relative aspect-[4/3] overflow-hidden bg-emerald-50/50">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center">
                      <Sprout className="w-16 h-16 text-emerald-200" />
                    </div>
                  )}
                  
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full shadow-lg border border-white/50">
                     <span className="text-sm font-bold text-emerald-700">{product.quantity} <span className="font-medium text-gray-500">{product.unit}s</span></span>
                  </div>
                </div>
                
                <div className="p-4 sm:p-6 relative flex-grow flex flex-col">
                  {/* Floating price tag */}
                  <div className="absolute -top-6 sm:-top-8 right-4 sm:right-6 w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl sm:rounded-2xl shadow-lg shadow-emerald-500/30 flex items-center justify-center border-2 sm:border-[3px] border-white group-hover:scale-110 transition-transform duration-300 group-hover:rotate-3">
                     <div className="flex items-center text-white font-black text-sm sm:text-lg">
                       <IndianRupee className="w-3 h-3 sm:w-4 h-4 mr-0.5" />
                       {product.price}
                     </div>
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 mb-2 pr-16">{product.name}</h3>
                  <p className="text-gray-500 text-sm mb-6 line-clamp-2 flex-grow">{product.description || 'No description'}</p>
                  
                  <div className="mt-auto pt-4 border-t border-emerald-100/50">
                    <button
                      onClick={() => handleDeleteProduct(product.id)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-50/50 hover:bg-red-500 text-red-600 hover:text-white rounded-xl transition-all duration-300 font-bold group/btn"
                    >
                      <Trash2 className="w-4 h-4 transition-transform group-hover/btn:scale-110 group-hover/btn:-rotate-12" />
                      Delete Listing
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        </>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3 mb-2">
                <ShoppingCart className="w-8 h-8 text-indigo-600" />
                Customer Orders
              </h2>
              <p className="text-gray-600 font-medium text-lg">Track and manage purchases made by consumers.</p>
            </div>

            {orders.length === 0 ? (
              <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-xl border border-white/60 p-16 text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <Package className="w-12 h-12 text-indigo-300" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">No Orders Yet</h3>
                <p className="text-gray-500 text-lg">When customers buy your produce, they will appear securely here.</p>
              </div>
            ) : (
              <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-xl border border-white/50 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200/50">
                    <thead className="bg-gray-50/50">
                      <tr>
                        <th className="px-4 sm:px-8 py-3 sm:py-5 text-left text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">Order ID</th>
                        <th className="px-4 sm:px-8 py-3 sm:py-5 text-left text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">Product</th>
                        <th className="px-4 sm:px-8 py-3 sm:py-5 text-left text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">Qty</th>
                        <th className="px-4 sm:px-8 py-3 sm:py-5 text-left text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">Total</th>
                        <th className="px-4 sm:px-8 py-3 sm:py-5 text-left text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-4 sm:px-8 py-3 sm:py-5 text-right text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {orders.map((order) => {
                        const product = products.find(p => p.id === order.product_id);
                        return (
                          <tr key={order.id} className="hover:bg-white/40 transition-colors group">
                            <td className="px-4 sm:px-8 py-3 sm:py-5 whitespace-nowrap text-[12px] sm:text-sm font-medium text-gray-900">
                              <span className="font-mono bg-gray-100/50 px-1.5 py-0.5 rounded text-indigo-600">#{order.id.slice(0, 6)}</span>
                            </td>
                            <td className="px-4 sm:px-8 py-3 sm:py-5 whitespace-nowrap">
                              <div className="flex items-center gap-2 sm:gap-3">
                                {product?.image_url ? (
                                  <img src={product.image_url} alt={product.name} className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg object-cover shadow-sm" />
                                ) : (
                                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                                    <Sprout className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500" />
                                  </div>
                                )}
                                <span className="font-bold text-gray-800 text-xs sm:text-sm">{product?.name || 'Unknown'}</span>
                              </div>
                            </td>
                            <td className="px-4 sm:px-8 py-3 sm:py-5 whitespace-nowrap text-[12px] sm:text-sm text-gray-600 font-medium">{order.quantity}</td>
                            <td className="px-4 sm:px-8 py-3 sm:py-5 whitespace-nowrap text-[12px] sm:text-sm text-gray-900 font-bold">
                              <div className="flex items-center">
                                <IndianRupee className="w-3 h-3 sm:w-4 h-4 text-gray-400 mr-0.5" />
                                {order.total_price.toFixed(2)}
                              </div>
                            </td>
                            <td className="px-4 sm:px-8 py-3 sm:py-5 whitespace-nowrap">
                               {order.status === 'completed' && <span className="inline-flex items-center gap-1 px-1.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold bg-green-100 text-green-700"><CheckCircle className="w-3 sm:w-3.5 h-3 sm:h-3.5" /> Done</span>}
                               {order.status === 'cancelled' && <span className="inline-flex items-center gap-1 px-1.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold bg-red-100 text-red-700 border border-red-200"><XCircle className="w-3 sm:w-3.5 h-3 sm:h-3.5" /> Cancelled</span>}
                               {order.status === 'pending' && <span className="inline-flex items-center gap-1 px-1.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold bg-amber-100 text-amber-700 animate-pulse"><Clock className="w-3 sm:w-3.5 h-3 sm:h-3.5" /> Review</span>}
                            </td>
                            <td className="px-4 sm:px-8 py-3 sm:py-5 whitespace-nowrap text-right">
                              {order.status === 'pending' && (
                                <button 
                                  onClick={() => handleMarkComplete(order.id)}
                                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md shadow-indigo-500/30 hover:-translate-y-0.5 transition-all"
                                >
                                  Mark Complete
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
