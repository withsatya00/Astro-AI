import React from 'react';
import { useLocation } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext.jsx';
import AuthModal from '../components/AuthModal/AuthModal.jsx';
import UserAccountModal from '../components/UserAccountModal/UserAccountModal.jsx';
import Navbar from '../components/Navbar/Navbar.jsx';
import GlobalFooter from '../components/GlobalFooter/GlobalFooter.jsx';

export default function Layout({ children }) {
  const location = useLocation();
  const isChatroom = location.pathname.startsWith('/consultation') || location.pathname.startsWith('/consult');

  return (
    <AuthProvider>
      <div id="app-root" className="site-layout-shell min-h-screen flex flex-col bg-[#FFFDF7] w-full max-w-full overflow-x-hidden">
        {!isChatroom && <Navbar />}
        <main className="site-layout-outlet flex-1 w-full min-w-0 max-w-full" id="site-layout-outlet">
          {children}
        </main>
        {!isChatroom && <GlobalFooter />}
        <AuthModal />
        <UserAccountModal />
      </div>
    </AuthProvider>
  );
}
