import { HelpCircle, X, AlertTriangle } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'info' | 'warning' | 'danger';
}

export function ConfirmModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = 'Confirm', 
  cancelText = 'Cancel',
  type = 'info'
}: ConfirmModalProps) {
  if (!isOpen) return null;

  const themes = {
    info: {
      icon: <HelpCircle className="w-10 h-10 text-white" />,
      gradient: 'from-blue-400 to-indigo-600',
      shadow: 'shadow-blue-500/40',
      button: 'from-blue-500 to-indigo-600',
      buttonShadow: 'shadow-blue-500/30'
    },
    warning: {
      icon: <AlertTriangle className="w-10 h-10 text-white" />,
      gradient: 'from-amber-400 to-orange-600',
      shadow: 'shadow-amber-500/40',
      button: 'from-amber-500 to-orange-600',
      buttonShadow: 'shadow-amber-500/30'
    },
    danger: {
      icon: <AlertTriangle className="w-10 h-10 text-white" />,
      gradient: 'from-red-400 to-rose-600',
      shadow: 'shadow-red-500/40',
      button: 'from-red-500 to-rose-600',
      buttonShadow: 'shadow-red-500/30'
    }
  };

  const theme = themes[type];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Dark overlay with backdrop blur */}
      <div 
        className="absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity animate-in fade-in duration-300" 
        onClick={onClose}
      />

      {/* Floating Glossy Modal Card */}
      <div className="relative w-full max-w-sm bg-white/70 backdrop-blur-2xl border border-white/80 rounded-[2rem] shadow-[0_30px_60px_rgba(0,0,0,0.15)] p-8 text-center animate-in fade-in zoom-in-95 duration-500 overflow-hidden transform hover:-translate-y-1 transition-transform">
        
        {/* Subtle decorative glow inside card */}
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-opacity-20 rounded-full blur-3xl ${type === 'info' ? 'bg-blue-400' : type === 'warning' ? 'bg-amber-400' : 'bg-red-400'}`} />

        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-white/50 hover:bg-white rounded-full p-2 transition-all z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="relative z-10">
          <div className={`mx-auto w-20 h-20 bg-gradient-to-br ${theme.gradient} rounded-3xl shadow-lg ${theme.shadow} flex items-center justify-center mb-6 transform rotate-3 hover:rotate-6 transition-transform duration-300`}>
            {theme.icon}
          </div>
          
          <h2 className={`text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r ${theme.gradient} tracking-tight mb-2`}>
            {title}
          </h2>
          <p className="text-gray-600 font-medium px-2">
            {message}
          </p>

          <div className="mt-8 space-y-3">
            <button
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className={`w-full py-4 bg-gradient-to-r ${theme.button} text-white font-bold rounded-2xl shadow-lg ${theme.buttonShadow} hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 transform active:scale-95`}
            >
              {confirmText}
            </button>
            
            <button
              onClick={onClose}
              className="w-full py-3.5 bg-white/50 hover:bg-white text-gray-600 font-bold rounded-2xl border border-white/80 transition-all duration-300 transform active:scale-95"
            >
              {cancelText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
