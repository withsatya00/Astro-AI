import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { fetchWallet } from '../WalletModal/walletApi.js';
import Icon from '../ui/Icon.jsx';

// ₹1,250.50 / ₹500 — paise only when there are some, so the header pill stays short.
const formatRupees = (n) => {
  const value = Number(n || 0);
  const paise = Math.round(value * 100) % 100 !== 0;
  return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: paise ? 2 : 0, maximumFractionDigits: 2 })}`;
};

// Last balance any page announced, so a wallet button mounted later (e.g. in the drawer) starts from it.
let lastBalance = 0;
window.addEventListener('astro:wallet-updated', (e) => {
  if (e.detail?.balance !== undefined) lastBalance = Number(e.detail.balance);
});

// Loads the server balance for the signed-in account. Call once, from the header.
export function useWalletSync() {
  const { currentUser } = useAuth();
  useEffect(() => {
    if (!currentUser) {
      window.dispatchEvent(new CustomEvent('astro:wallet-updated', { detail: { balance: 0 } }));
      return;
    }
    fetchWallet().catch(() => { /* keep the last known value; the wallet page shows the error */ });
  }, [currentUser]);
}

// Wallet balance for the signed-in account; zero when signed out. Updates whenever any page changes the wallet.
export function useWalletBalance() {
  const [balance, setBalance] = useState(lastBalance);
  useEffect(() => {
    const onUpdate = (e) => { if (e.detail?.balance !== undefined) setBalance(Number(e.detail.balance)); };
    window.addEventListener('astro:wallet-updated', onUpdate);
    return () => window.removeEventListener('astro:wallet-updated', onUpdate);
  }, []);
  return formatRupees(balance);
}

export const displayName = (user) => (user?.full_name || user?.name || user?.email?.split('@')[0] || 'Account').trim();

export function WalletButton({ compact = false }) {
  const balance = useWalletBalance();
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate('/wallet')}
      title="Wallet & recharge"
      aria-label={`Wallet balance ${balance}`}
      className="group flex h-10 items-center gap-2 rounded-full border border-honey-200 bg-gradient-to-b from-honey-50 to-[#FBF2D2] pl-1 pr-1 max-sm:pr-3 max-[379px]:pr-1 text-honey-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] transition hover:border-honey-300 hover:shadow-[0_6px_16px_-8px_rgba(185,139,39,0.55)]"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-honey-300 to-honey-500 text-white shadow-[0_2px_6px_-1px_rgba(185,139,39,0.6)]">
        <Icon name="wallet" className="h-[17px] w-[17px]" strokeWidth={2} />
      </span>
      <span translate="no" className={`text-[14px] font-bold tabular-nums tracking-tight text-honey-700 ${compact ? 'hidden min-[380px]:inline' : ''}`}>
        {balance}
      </span>
      <span className={`h-7 w-7 shrink-0 items-center justify-center rounded-full bg-leaf-600 text-white transition-transform duration-200 group-hover:rotate-90 group-hover:bg-leaf-700 ${compact ? 'hidden sm:flex' : 'flex'}`}>
        <Icon name="plus" className="h-3.5 w-3.5" strokeWidth={2.6} />
      </span>
    </button>
  );
}

export function AccountButton() {
  const { currentUser, openAuthModal, openUserAccountModal } = useAuth();

  if (currentUser) {
    const name = displayName(currentUser);
    return (
      <button
        type="button"
        onClick={openUserAccountModal}
        title="My account"
        className="flex h-10 items-center gap-2 rounded-full border border-cream-line bg-white pl-1 pr-3 text-stone-800 transition hover:border-leaf-200 hover:bg-leaf-50"
      >
        <span translate="no" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-leaf-500 to-leaf-700 text-[14px] font-bold uppercase text-white">
          {name.charAt(0)}
        </span>
        <span translate="no" className="max-w-[7.5rem] truncate text-[14px] font-semibold">
          {name.split(' ')[0]}
        </span>
        <Icon name="chevron" className="h-3 w-3 text-stone-400" strokeWidth={2.4} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => openAuthModal('login')}
      title="Log in or create an account"
      aria-label="Log In"
      className="flex h-10 items-center justify-center gap-2 rounded-full bg-gradient-to-b px-5 from-leaf-500 to-leaf-700 text-[14.5px] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(76,128,8,0.55),inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:-translate-y-px hover:from-leaf-600 hover:to-leaf-800 hover:shadow-[0_10px_20px_-8px_rgba(76,128,8,0.6)] active:translate-y-0"
    >
      <Icon name="user" className="h-[17px] w-[17px]" strokeWidth={2} />
      <span>Log In</span>
    </button>
  );
}
