import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SignIn } from './pages/SignIn';
import { SignUp } from './pages/SignUp';
import { FarmerDashboard } from './pages/FarmerDashboard';
import { ConsumerMarketplace } from './pages/ConsumerMarketplace';

function AppContent() {
  const { user, profile, loading } = useAuth();
  const [showSignUp, setShowSignUp] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!user) {
    return showSignUp ? (
      <SignUp onNavigateToSignIn={() => setShowSignUp(false)} />
    ) : (
      <SignIn onNavigateToSignUp={() => setShowSignUp(true)} />
    );
  }

  if (profile?.user_type === 'farmer') {
    return <FarmerDashboard />;
  }

  if (profile?.user_type === 'consumer') {
    return <ConsumerMarketplace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent mb-4"></div>
      <p className="text-gray-600 font-medium">Setting up your profile...</p>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
