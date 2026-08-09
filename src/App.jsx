import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from "./config/firebase";
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import { BudgetProvider } from './context/BudgetContext';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans">
        <p className="text-slate-600 font-medium">Loading app...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {user ? (
        <BudgetProvider user={user}>
          <Dashboard user={user} />
        </BudgetProvider>
      ) : (
        <Login />
      )}
    </div>
  );
}

export default App;