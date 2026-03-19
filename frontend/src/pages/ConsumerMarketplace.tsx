import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api, Product, Order } from '../lib/api';
import { ShoppingCart, LogOut, Package, ArrowLeft, Loader2, IndianRupee, XCircle, CheckCircle, Clock, Truck } from 'lucide-react';
import { SuccessModal } from '../components/SuccessModal';

export function ConsumerMarketplace() {
  const { profile, signOut } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [showOrders, setShowOrders] = useState(false);
  const [purchasingProduct, setPurchasingProduct] = useState<string | null>(null);
  const [successModalData, setSuccessModalData] = useState<{isOpen: boolean, title: string, message: string, withEffects?: boolean, confirmText?: string}>({ 
    isOpen: false, title: '', message: '', withEffects: false, confirmText: 'Continue'
  });

  const [purchaseModalData, setPurchaseModalData] = useState<{isOpen: boolean, product: Product | null}>({ isOpen: false, product: null });
  const [purchaseQuantity, setPurchaseQuantity] = useState<string>('1');
  const [cancelModalData, setCancelModalData] = useState<{isOpen: boolean, order: Order | null}>({ isOpen: false, order: null });
  const [isCancelling, setIsCancelling] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadProducts() {
    try {
      const data = await api.products.getAll();
      setProducts(data || []);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadOrders() {
    try {
      const data = await api.orders.getConsumerOrders();
      setOrders(data || []);
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  }

  function handlePurchase(product: Product) {
    setPurchaseModalData({ isOpen: true, product });
    setPurchaseQuantity('1');
  }

  async function handleConfirmCancel() {
    const order = cancelModalData.order;
    if (!order) return;
    setIsCancelling(true);

    try {
      await api.orders.cancel(order.id);
      
      setSuccessModalData({
        isOpen: true,
        title: 'Order Cancelled',
        message: `Order #${order.id.slice(0, 8)} has been successfully cancelled and refunded.`,
        withEffects: false
      });

      loadOrders();
      loadProducts();
    } catch (error: any) {
       console.error('Error cancelling order:', error);
       alert(`Failed to cancel order: ${error.message}`);
    } finally {
      setIsCancelling(false);
      setCancelModalData({ isOpen: false, order: null });
    }
  }

  async function handleConfirmPurchase() {
    const product = purchaseModalData.product;
    if (!product) return;

    const quantity = parseInt(purchaseQuantity);

    if (isNaN(quantity) || quantity <= 0) {
      alert('Please enter a valid quantity');
      return;
    }

    if (quantity > product.quantity) {
      alert('Not enough quantity available');
      return;
    }

    setPurchaseModalData({ isOpen: false, product: null });
    setPurchasingProduct(product.id);

    try {
      const totalPrice = product.price * quantity;

      await api.orders.place({
        product_id: product.id,
        farmer_id: product.farmer_id,
        quantity,
        total_price: totalPrice
      });

      setSuccessModalData({
        isOpen: true,
        title: 'Hooray, Order Confirmed!',
        message: `You successfully purchased ${quantity} ${product.unit} of ${product.name}! Support local farmers.`,
        withEffects: true,
        confirmText: 'Awesome!'
      });
      
      loadProducts();
      loadOrders();
    } catch (error: any) {
      console.error('Error placing order:', error);
      alert(`Failed to place order: ${error.message}`);
    } finally {
      setPurchasingProduct(null);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 relative overflow-hidden font-sans">
      <SuccessModal 
        isOpen={successModalData.isOpen}
        onClose={() => setSuccessModalData({ ...successModalData, isOpen: false })}
        title={successModalData.title}
        message={successModalData.message}
        withSoundAndConfetti={successModalData.withEffects}
        confirmText={successModalData.confirmText}
      />

      {/* Glossy Purchase Modal */}
      {purchaseModalData.isOpen && purchaseModalData.product && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity" 
            onClick={() => setPurchaseModalData({ isOpen: false, product: null })}
          />
          <div className="relative w-full max-w-md bg-white/80 backdrop-blur-2xl border border-white/60 rounded-[1.5rem] sm:rounded-[2rem] shadow-[0_30px_60px_rgba(0,0,0,0.15)] p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-300">
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Purchase Produce</h3>
            <p className="text-gray-600 mb-6">
              How many {purchaseModalData.product.unit} of <span className="font-semibold text-indigo-700">{purchaseModalData.product.name}</span> would you like to purchase?<br/>
              <span className="text-sm text-gray-500 font-medium">(Available: {purchaseModalData.product.quantity} {purchaseModalData.product.unit})</span>
            </p>
            
            <div className="relative mb-6">
               <input 
                 type="number"
                 min="1"
                 max={purchaseModalData.product.quantity}
                 autoFocus
                 value={purchaseQuantity}
                 onChange={(e) => setPurchaseQuantity(e.target.value)}
                 className="w-full pl-4 pr-12 py-3 bg-white/50 backdrop-blur-sm border border-indigo-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-inner text-lg font-semibold text-gray-800"
               />
               <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400 font-medium">
                 {purchaseModalData.product.unit}
               </div>
            </div>

            <div className="flex gap-4">
               <button 
                 onClick={() => setPurchaseModalData({ isOpen: false, product: null })}
                 className="flex-1 py-3 bg-white hover:bg-gray-50 text-gray-700 font-bold rounded-xl shadow-sm border border-gray-200 transition-all"
               >
                 Cancel
               </button>
               <button 
                 onClick={handleConfirmPurchase}
                 className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:-translate-y-0.5 transition-all"
               >
                 Confirm Order
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Glossy Cancel Order Modal */}
      {cancelModalData.isOpen && cancelModalData.order && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity" 
            onClick={() => !isCancelling && setCancelModalData({ isOpen: false, order: null })}
          />
          <div className="relative w-full max-w-md bg-white/80 backdrop-blur-2xl border border-red-100/60 rounded-[1.5rem] sm:rounded-[2rem] shadow-[0_30px_60px_rgba(239,68,68,0.15)] p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-300">
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Cancel Order?</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to cancel order <span className="font-mono text-indigo-600">#{cancelModalData.order.id.slice(0, 8)}</span>?<br/>
              <span className="text-sm font-medium text-red-500">This action cannot be undone.</span>
            </p>

            <div className="flex gap-4">
               <button 
                 onClick={() => setCancelModalData({ isOpen: false, order: null })}
                 disabled={isCancelling}
                 className="flex-1 py-3 bg-white hover:bg-gray-50 text-gray-700 font-bold rounded-xl shadow-sm border border-gray-200 transition-all disabled:opacity-50"
               >
                 Keep Order
               </button>
               <button 
                 onClick={handleConfirmCancel}
                 disabled={isCancelling}
                 className="flex-1 py-3 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-bold rounded-xl shadow-lg shadow-red-500/30 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center disabled:opacity-70 disabled:hover:translate-y-0"
               >
                 {isCancelling ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Yes, Cancel it!'}
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Decorative background blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-32 left-1/2 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 border-b border-white/50 shadow-[0_4px_30px_rgba(0,0,0,0.05)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 sm:h-20">
            <div className="flex items-center group cursor-pointer" onClick={() => setShowOrders(false)}>
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30 mr-3 sm:mr-4 transform transition-all duration-300 group-hover:scale-105 group-hover:shadow-blue-500/50">
                <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-700 tracking-tight">
                  F2C Market
                </h1>
                <p className="text-xs sm:text-sm font-medium text-gray-500">Welcome back, {profile?.full_name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <button
                onClick={() => setShowOrders(!showOrders)}
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-white/50 hover:bg-white/80 border border-white/50 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 text-gray-700 font-medium"
              >
                <Package className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />
                <span className="hidden sm:inline">My Orders</span>
                <span className="bg-indigo-100 text-indigo-700 px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-bold">{orders.length}</span>
              </button>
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
        {showOrders ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 gap-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2 sm:gap-3">
                <Package className="w-6 h-6 sm:w-8 sm:h-8 text-indigo-600" />
                Order History
              </h2>
              <button
                onClick={() => setShowOrders(false)}
                className="flex items-center gap-2 bg-white/60 backdrop-blur-md px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl border border-white/60 shadow-sm hover:shadow-md hover:bg-white/80 transition-all font-medium text-gray-700 text-xs sm:text-sm"
              >
                <ArrowLeft className="w-3 h-3 sm:w-4 h-4" />
                Back to Market
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-xl border border-white/60 p-16 text-center transform transition-all duration-500 hover:shadow-2xl">
                <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <Package className="w-12 h-12 text-indigo-300" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">No orders placed yet</h3>
                <p className="text-gray-500 text-lg max-w-md mx-auto">Discover fresh local produce and make your first purchase to see it here.</p>
                <button
                  onClick={() => setShowOrders(false)}
                  className="mt-8 px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold shadow-lg shadow-blue-500/30 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-xl border border-white/50 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200/50">
                    <thead className="bg-gray-50/50">
                      <tr>
                        <th className="px-4 sm:px-8 py-3 sm:py-5 text-left text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">Order ID</th>
                        <th className="px-4 sm:px-8 py-3 sm:py-5 text-left text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">Qty</th>
                        <th className="px-4 sm:px-8 py-3 sm:py-5 text-left text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">Total</th>
                        <th className="px-4 sm:px-8 py-3 sm:py-5 text-left text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-4 sm:px-8 py-3 sm:py-5 text-left text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-4 sm:px-8 py-3 sm:py-5 text-right text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {orders.map((order) => {
                        const product = products.find(p => p.id === order.product_id);
                        const isExpanded = expandedOrderId === order.id;

                        return (
                          <React.Fragment key={order.id}>
                            <tr 
                              onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                              className={`transition-colors cursor-pointer ${isExpanded ? 'bg-indigo-50/50' : 'hover:bg-white/40'}`}
                            >
                              <td className="px-4 sm:px-8 py-3 sm:py-5 whitespace-nowrap text-[12px] sm:text-sm font-medium text-gray-900">
                                <span className="font-mono bg-gray-100/50 px-1.5 py-0.5 rounded text-indigo-600">#{order.id.slice(0, 6)}</span>
                              </td>
                              <td className="px-4 sm:px-8 py-3 sm:py-5 whitespace-nowrap text-[12px] sm:text-sm text-gray-600 font-medium">
                                {order.quantity} {product?.unit || 'units'}
                              </td>
                              <td className="px-4 sm:px-8 py-3 sm:py-5 whitespace-nowrap text-[12px] sm:text-sm text-gray-900 font-bold">
                                <div className="flex items-center">
                                  <IndianRupee className="w-3 h-3 sm:w-4 h-4 text-gray-400 mr-0.5" />
                                  {order.total_price.toFixed(2)}
                                </div>
                              </td>
                              <td className="px-4 sm:px-8 py-3 sm:py-5 whitespace-nowrap">
                                <span className={`px-2 sm:px-3 py-0.5 sm:py-1 inline-flex text-[10px] sm:text-xs leading-5 font-bold rounded-full shadow-sm ${
                                    order.status === 'completed' ? 'bg-green-100/80 text-green-700 border border-green-200'
                                    : order.status === 'pending' ? 'bg-amber-100/80 text-amber-700 border border-amber-200'
                                    : 'bg-red-100/80 text-red-700 border border-red-200'
                                  }`}>
                                  <span className="capitalize">{order.status}</span>
                                </span>
                              </td>
                              <td className="px-4 sm:px-8 py-3 sm:py-5 whitespace-nowrap text-[12px] sm:text-sm text-gray-500 font-medium">
                                {new Date(order.created_at).toLocaleDateString(undefined, {
                                  year: 'numeric', month: 'short', day: 'numeric'
                                })}
                              </td>
                              <td className="px-4 sm:px-8 py-3 sm:py-5 whitespace-nowrap text-right text-[12px] sm:text-sm font-medium">
                                {order.status === 'pending' && (
                                  <button
                                    onClick={(e) => { e.stopPropagation(); setCancelModalData({ isOpen: true, order }); }}
                                    className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg transition-all border border-red-100 shadow-sm hover:shadow"
                                  >
                                    Cancel
                                  </button>
                                )}
                              </td>
                            </tr>

                            {/* Expandable Order Tracking Flow */}
                            {isExpanded && (
                              <tr className="bg-indigo-50/30 border-b border-indigo-100/50">
                                <td colSpan={6} className="px-4 sm:px-8 py-4 sm:py-8 animate-in slide-in-from-top-2 fade-in duration-300">
                                   <div className="flex flex-col md:flex-row gap-4 sm:gap-8 items-center max-w-5xl mx-auto bg-white/80 backdrop-blur-md rounded-2xl p-4 sm:p-6 shadow-sm border border-white">
                                      {/* Product Info Component */}
                                      <div className="flex items-center gap-6 w-full md:w-1/3">
                                         {product?.image_url ? (
                                            <img src={product.image_url} alt={product.name} className="w-24 h-24 rounded-2xl object-cover shadow-sm border border-gray-100" />
                                         ) : (
                                            <div className="w-24 h-24 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                                               <Package className="w-10 h-10 text-indigo-300" />
                                            </div>
                                         )}
                                         <div>
                                            <h4 className="font-bold text-lg text-gray-900">{product?.name || 'Local Produce'}</h4>
                                            <p className="text-gray-500 font-medium text-sm">Amount: {order.quantity} {product?.unit || 'units'}</p>
                                         </div>
                                      </div>

                                      {/* Tracking Pipeline Component */}
                                      <div className="flex-1 w-full bg-slate-50/80 rounded-2xl p-6 border border-slate-100">
                                         <h5 className="text-sm font-bold text-slate-700 uppercase tracking-widest mb-6 text-center">Live Tracking Status</h5>
                                         
                                         {order.status === 'cancelled' ? (
                                            <div className="flex flex-col items-center justify-center text-red-500">
                                               <XCircle className="w-12 h-12 mb-2 animate-in zoom-in duration-300" />
                                               <p className="font-bold text-lg">Order Safely Cancelled</p>
                                               <p className="text-sm font-medium text-red-400 mt-1">Payment completely refunded and items restored to inventory.</p>
                                            </div>
                                         ) : (
                                            <div className="relative flex justify-between items-center w-full max-w-lg mx-auto">
                                               {/* Connecting Line */}
                                               <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 -z-10 rounded-full -translate-y-1/2"></div>
                                               <div className={`absolute top-1/2 left-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-600 -z-10 rounded-full -translate-y-1/2 transition-all duration-1000 ${order.status === 'completed' ? 'w-full' : 'w-0'}`}></div>

                                               {/* Stage 1: Ordered */}
                                               <div className="flex flex-col items-center gap-2">
                                                  <div className="w-10 h-10 rounded-full bg-indigo-600 shadow-lg shadow-indigo-500/30 flex items-center justify-center text-white ring-4 ring-white">
                                                     <CheckCircle className="w-5 h-5" />
                                                  </div>
                                                  <p className="font-bold text-sm text-indigo-900 absolute -bottom-6">Ordered</p>
                                               </div>

                                               {/* Stage 2: Processing */}
                                               <div className="flex flex-col items-center gap-2">
                                                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ring-4 ring-white transition-colors duration-500 ${order.status === 'pending' ? 'bg-amber-400 text-white shadow-lg shadow-amber-400/30 animate-pulse' : 'bg-indigo-600 text-white shadow-indigo-500/30'}`}>
                                                     <Clock className="w-5 h-5" />
                                                  </div>
                                                  <p className={`font-bold text-sm absolute -bottom-6 ${order.status === 'pending' ? 'text-amber-600' : 'text-indigo-900'}`}>Processing</p>
                                               </div>

                                               {/* Stage 3: Completed */}
                                               <div className="flex flex-col items-center gap-2">
                                                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ring-4 ring-white transition-colors duration-500 ${order.status === 'completed' ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' : 'bg-slate-100 text-slate-300'}`}>
                                                     <Truck className="w-5 h-5" />
                                                  </div>
                                                  <p className={`font-bold text-sm absolute -bottom-6 ${order.status === 'completed' ? 'text-green-600' : 'text-slate-400'}`}>Delivered!</p>
                                               </div>
                                            </div>
                                         )}
                                      </div>
                                   </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-6 sm:mb-10 text-center sm:text-left">
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight mb-2 sm:mb-3">Fresh Marketplace</h2>
              <p className="text-base sm:text-lg text-gray-600 font-medium max-w-2xl">Direct from local farmers to your table. Experience the freshest produce at the best prices.</p>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
                <p className="text-indigo-600 font-medium animate-pulse">Loading fresh products...</p>
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white/50 backdrop-blur-xl rounded-3xl shadow-xl border border-white/60 p-16 text-center">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Package className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Market is empty right now</h3>
                <p className="text-gray-500">Farmers haven't listed any products yet. Please check back later.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-8">
                {products.map((product) => (
                  <div key={product.id} className="group flex flex-col bg-white/60 backdrop-blur-xl rounded-[1.5rem] sm:rounded-[2rem] border border-white/80 overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] hover:-translate-y-2 transition-all duration-300">
                    <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-indigo-50 to-blue-50 flex items-center justify-center">
                          <Package className="w-16 h-16 text-indigo-200" />
                        </div>
                      )}
                      
                      {/* Quantity Badge */}
                      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full shadow-lg border border-white/50">
                        <span className="text-sm font-bold text-indigo-700">{product.quantity} <span className="font-medium text-gray-500">{product.unit}s left</span></span>
                      </div>
                    </div>
                    
                    <div className="p-4 sm:p-6 relative flex-grow flex flex-col">
                      {/* Price Tag Floating */}
                      <div className="absolute -top-6 sm:-top-8 right-4 sm:right-6 w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl sm:rounded-2xl shadow-lg shadow-blue-600/30 flex items-center justify-center border-2 sm:border-[3px] border-white group-hover:scale-110 transition-transform duration-300 group-hover:rotate-3">
                         <div className="flex items-center text-white font-black text-sm sm:text-lg">
                           <IndianRupee className="w-3 h-3 sm:w-4 h-4 mr-0.5" />
                           {product.price}
                         </div>
                      </div>

                      <h3 className="text-xl font-bold text-gray-900 mb-2 pr-16">{product.name}</h3>
                      <p className="text-gray-500 text-sm mb-6 line-clamp-2 flex-grow">{product.description || 'No description provided for this fresh product.'}</p>
                      
                      <div className="mt-auto pt-4 border-t border-gray-100">
                        <button
                          onClick={() => handlePurchase(product)}
                          disabled={purchasingProduct === product.id}
                          className="relative w-full overflow-hidden flex items-center justify-center gap-2 bg-gray-900 text-white py-3.5 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-base group/btn"
                        >
                          {/* Button Hover Effect Blob */}
                          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>
                          
                          <div className="relative flex items-center gap-2 z-10">
                            {purchasingProduct === product.id ? (
                              <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Processing...
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="w-5 h-5 transition-transform group-hover/btn:-translate-x-1" />
                                Buy Now
                              </>
                            )}
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
