import React, { useState, useEffect } from 'react';
import { Navbar, Hero, Features, Pricing, Footer, Login, SignUp } from './components/Marketing';
import { Testimonials, FAQ } from './components/MarketingSections';
import Dashboard from './components/Dashboard';
import { useAuth } from './contexts/AuthContext';

// Simple Router implementation since we can't use React Router DOM in this specific constraints easily without extra files
// In a real Next.js app, these would be separate file routes.

type Page = 'home' | 'pricing' | 'login' | 'signup' | 'dashboard';

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const { isAuthenticated, isLoading } = useAuth();

  // Simple hash-based routing handler to support browser back button
  useEffect(() => {
    const handleHashChange = () => {
      // Extract page name from hash, ignoring query parameters and leading slash
      // e.g. #/dashboard?param=1 -> dashboard
      const rawHash = window.location.hash.slice(1);
      const hashWithoutSlash = rawHash.startsWith('/') ? rawHash.slice(1) : rawHash;
      const pageName = hashWithoutSlash.split('?')[0];

      if (['home', 'pricing', 'login', 'signup', 'dashboard'].includes(pageName)) {
        setCurrentPage(pageName as Page);
      } else {
        setCurrentPage('home');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    // Initial check
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Redirect to login if trying to access dashboard without auth
  useEffect(() => {
    if (currentPage === 'dashboard' && !isLoading && !isAuthenticated) {
      navigate('login');
    }
  }, [currentPage, isAuthenticated, isLoading]);

  const navigate = (page: Page) => {
    window.location.hash = page;
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  // Show loading spinner while checking auth
  if (isLoading && currentPage === 'dashboard') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400 font-display uppercase tracking-widest text-[10px] font-black">Initialising...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary">

      {currentPage === 'home' && (
        <>
          <Navbar onNavigate={navigate} />
          <Hero onNavigate={navigate} />
          <Features />
          <Testimonials />
          <Pricing onNavigate={navigate} />
          <FAQ />
          <Footer />
        </>
      )}

      {currentPage === 'pricing' && (
        <>
          <Navbar onNavigate={navigate} />
          <div className="pt-20">
            <Pricing onNavigate={navigate} />
            <FAQ />
          </div>
          <Footer />
        </>
      )}

      {currentPage === 'login' && (
        <Login onNavigate={navigate} />
      )}

      {currentPage === 'signup' && (
        <SignUp onNavigate={navigate} />
      )}

      {currentPage === 'dashboard' && isAuthenticated && (
        <Dashboard onNavigate={navigate} />
      )}

    </div>
  );
}

export default function App() {
  return <AppContent />;
}