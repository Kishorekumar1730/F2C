import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Sprout, ShoppingBag, Leaf, Mail, Lock, User, Phone, MapPin, Loader2, UserPlus } from 'lucide-react';

interface SignUpProps {
  onNavigateToSignIn: () => void;
}

export function SignUp({ onNavigateToSignIn }: SignUpProps) {
  const { signUp } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    user_type: 'consumer' as 'farmer' | 'consumer',
    phone: '',
    address: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    const { error } = await signUp(formData.email, formData.password, {
      full_name: formData.full_name,
      user_type: formData.user_type,
      phone: formData.phone || undefined,
      address: formData.address || undefined,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-100 flex items-center justify-center p-3 sm:p-4 md:py-12 relative overflow-hidden font-sans">
      {/* Decorative background blobs */}
      <div className="absolute top-10 right-10 md:right-1/4 w-80 h-80 bg-teal-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute top-1/3 left-10 md:left-1/4 w-72 h-72 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-10 right-1/3 w-96 h-96 bg-green-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>

      <div className="relative z-10 w-full max-w-lg animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="bg-white/60 backdrop-blur-xl rounded-[1.5rem] sm:rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-white/80 p-5 sm:p-10 overflow-hidden relative">
          
          {/* Subtle top glare effect */}
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent"></div>

          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-green-400 to-emerald-600 rounded-2xl shadow-lg shadow-emerald-500/30 mb-3 sm:mb-4 transform transition-transform hover:scale-110 hover:rotate-3 duration-300">
              <Sprout className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
            </div>
            <h1 className="text-2xl sm:text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-green-700 to-teal-700 mb-1 sm:mb-2 tracking-tight">
              Join F2C
            </h1>
            <p className="text-sm sm:text-base text-gray-600 font-medium">Create your account to connect directly</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3 ml-1">
                I am a...
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, user_type: 'farmer' })}
                  className={`p-3 sm:p-4 rounded-xl border-2 transition-all duration-300 flex flex-col items-center justify-center gap-2 group hover:-translate-y-1 ${
                    formData.user_type === 'farmer'
                      ? 'border-emerald-500 bg-emerald-50/80 shadow-md shadow-emerald-500/10'
                      : 'border-white/60 bg-white/40 hover:bg-white/60 hover:border-emerald-200'
                  }`}
                >
                  <div className={`p-3 rounded-full transition-colors duration-300 ${
                    formData.user_type === 'farmer' ? 'bg-emerald-500 text-white' : 'bg-white text-gray-400 group-hover:text-emerald-500'
                  }`}>
                     <Leaf className="w-6 h-6" />
                  </div>
                  <span className={`text-sm font-bold ${
                    formData.user_type === 'farmer' ? 'text-emerald-700' : 'text-gray-500 group-hover:text-gray-700'
                  }`}>
                    Farmer
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, user_type: 'consumer' })}
                  className={`p-3 sm:p-4 rounded-xl border-2 transition-all duration-300 flex flex-col items-center justify-center gap-2 group hover:-translate-y-1 ${
                    formData.user_type === 'consumer'
                      ? 'border-blue-500 bg-blue-50/80 shadow-md shadow-blue-500/10'
                      : 'border-white/60 bg-white/40 hover:bg-white/60 hover:border-blue-200'
                  }`}
                >
                  <div className={`p-3 rounded-full transition-colors duration-300 ${
                    formData.user_type === 'consumer' ? 'bg-blue-500 text-white' : 'bg-white text-gray-400 group-hover:text-blue-500'
                  }`}>
                     <ShoppingBag className="w-6 h-6" />
                  </div>
                  <span className={`text-sm font-bold ${
                    formData.user_type === 'consumer' ? 'text-blue-700' : 'text-gray-500 group-hover:text-gray-700'
                  }`}>
                    Consumer
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5">
               <div className="md:col-span-2">
                  <label htmlFor="full_name" className="block text-xs sm:text-sm font-bold text-gray-700 mb-1 sm:mb-1.5 ml-1">
                    Full Name
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 sm:pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-emerald-500 text-gray-400">
                      <User className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <input
                      type="text"
                      id="full_name"
                      required
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      className="w-full pl-10 sm:pl-11 pr-4 py-2 sm:py-3 bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-inner transition-all placeholder-gray-400 font-medium text-gray-900 focus:bg-white text-sm sm:text-base"
                      placeholder="John Doe"
                    />
                  </div>
               </div>

               <div className="md:col-span-2">
                  <label htmlFor="email" className="block text-xs sm:text-sm font-bold text-gray-700 mb-1 sm:mb-1.5 ml-1">
                    Email Address
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 sm:pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-emerald-500 text-gray-400">
                      <Mail className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <input
                      type="email"
                      id="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-10 sm:pl-11 pr-4 py-2 sm:py-3 bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-inner transition-all placeholder-gray-400 font-medium text-gray-900 focus:bg-white text-sm sm:text-base"
                      placeholder="you@example.com"
                    />
                  </div>
               </div>

               <div>
                  <label htmlFor="password" className="block text-xs sm:text-sm font-bold text-gray-700 mb-1 sm:mb-1.5 ml-1">
                    Password
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 sm:pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-emerald-500 text-gray-400">
                      <Lock className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <input
                      type="password"
                      id="password"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full pl-10 sm:pl-11 pr-4 py-2 sm:py-3 bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-inner transition-all placeholder-gray-400 font-medium text-gray-900 focus:bg-white text-sm sm:text-base"
                      placeholder="••••••••"
                    />
                  </div>
               </div>

               <div>
                  <label htmlFor="confirmPassword" className="block text-xs sm:text-sm font-bold text-gray-700 mb-1 sm:mb-1.5 ml-1">
                    Confirm Password
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 sm:pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-emerald-500 text-gray-400">
                      <Lock className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <input
                      type="password"
                      id="confirmPassword"
                      required
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      className="w-full pl-10 sm:pl-11 pr-4 py-2 sm:py-3 bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-inner transition-all placeholder-gray-400 font-medium text-gray-900 focus:bg-white text-sm sm:text-base"
                      placeholder="••••••••"
                    />
                  </div>
               </div>

               <div className="md:col-span-2">
                  <label htmlFor="phone" className="block text-xs sm:text-sm font-bold text-gray-700 mb-1 sm:mb-1.5 ml-1">
                    Phone Number (Optional)
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 sm:pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-emerald-500 text-gray-400">
                      <Phone className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <input
                      type="tel"
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full pl-10 sm:pl-11 pr-4 py-2 sm:py-3 bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-inner transition-all placeholder-gray-400 font-medium text-gray-900 focus:bg-white text-sm sm:text-base"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
               </div>

               <div className="md:col-span-2">
                  <label htmlFor="address" className="block text-xs sm:text-sm font-bold text-gray-700 mb-1 sm:mb-1.5 ml-1">
                    Delivery/Farm Address (Optional)
                  </label>
                  <div className="relative group">
                    <div className="absolute top-2.5 sm:top-3 left-0 pl-3.5 sm:pl-4 flex items-start pointer-events-none transition-colors group-focus-within:text-emerald-500 text-gray-400">
                      <MapPin className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <textarea
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      rows={2}
                      className="w-full pl-10 sm:pl-11 pr-4 py-2 sm:py-3 bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 shadow-inner transition-all placeholder-gray-400 font-medium text-gray-900 focus:bg-white resize-none text-sm sm:text-base"
                      placeholder="123 Main St, City, State"
                    />
                  </div>
               </div>
            </div>

            {error && (
              <div className="bg-red-50/80 backdrop-blur-sm border border-red-200 text-red-700 px-4 py-3 flex items-start rounded-xl text-sm font-medium animate-in fade-in">
                <div className="flex-1">{error}</div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-4 sm:mt-6 relative w-full overflow-hidden flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-teal-500 text-white py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed group"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Join F2C
                  <UserPlus className="w-5 h-5 transition-transform group-hover:scale-110" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 sm:mt-8 text-center pt-1 sm:pt-2">
            <p className="text-gray-600 font-medium">
              Already have an account?{' '}
              <button
                onClick={onNavigateToSignIn}
                className="text-emerald-600 hover:text-emerald-700 font-bold underline decoration-2 underline-offset-4 decoration-emerald-600/30 hover:decoration-emerald-600 transition-colors inline-block"
              >
                Sign In Instead
              </button>
            </p>
          </div>
        </div>
        
        {/* Decorative shadow under the card */}
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-[80%] h-12 bg-emerald-500/20 rounded-full blur-2xl -z-10"></div>
      </div>
    </div>
  );
}
