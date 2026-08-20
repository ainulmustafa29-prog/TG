import React, { useState } from 'react';
import {
  Copy,
  Check,
  RefreshCw,
  Plus,
  QrCode,
  Sliders,
  Trash2,
  Radio,
  AlertCircle,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useMailbox } from '../context/MailboxContext';

interface TemporaryEmailCardProps {
  onOpenNewEmailModal: () => void;
  onOpenCustomModal: () => void;
  onOpenQrModal: () => void;
  onOpenDeleteModal: () => void;
}

export const TemporaryEmailCard: React.FC<TemporaryEmailCardProps> = ({
  onOpenNewEmailModal,
  onOpenCustomModal,
  onOpenQrModal,
  onOpenDeleteModal,
}) => {
  const {
    email,
    status,
    statusText,
    isLoadingInbox,
    isCreatingMailbox,
    refreshInbox,
    retryConnection,
    createFreshMailbox,
    copyEmail,
    copied,
    lastRefreshed,
  } = useMailbox();

  const [isRefreshingManual, setIsRefreshingManual] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshingManual(true);
    await refreshInbox(true);
    setTimeout(() => setIsRefreshingManual(false), 500);
  };

  // Format last refreshed time
  const formatTime = (date: Date | null) => {
    if (!date) return 'Never';
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <section
      id="temporary-email-card"
      className="relative max-w-4xl mx-auto px-4 sm:px-6 mb-8"
      aria-label="Temporary Email Address Card"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200/90 dark:border-slate-800 transition-all">
        {/* Top bar: Title & Status */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Your Temporary Email
            </h2>
          </div>

          {/* Mailbox Status Badge */}
          <div className="flex items-center gap-2">
            {status === 'active' && (
              <div
                id="status-badge-active"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/80"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span>Active</span>
              </div>
            )}

            {status === 'connecting' && (
              <div
                id="status-badge-connecting"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800/80"
              >
                <div className="w-2.5 h-2.5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
                <span>Connecting...</span>
              </div>
            )}

            {status === 'offline' && (
              <div
                id="status-badge-offline"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
              >
                <Radio className="w-3 h-3 text-slate-400" />
                <span>Offline</span>
              </div>
            )}

            {status === 'error' && (
              <div
                id="status-badge-error"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800/80"
              >
                <AlertCircle className="w-3 h-3 text-rose-500" />
                <span>Error</span>
              </div>
            )}
          </div>
        </div>

        {/* Error Alert Banner if connection failed */}
        {status === 'error' && (
          <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-700 dark:text-rose-300">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{statusText || 'Unable to connect to temporary email service.'}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => retryConnection()}
                disabled={isCreatingMailbox || isLoadingInbox}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className={`w-3 h-3 ${isLoadingInbox ? 'animate-spin' : ''}`} />
                <span>Retry</span>
              </button>
              <button
                type="button"
                onClick={() => createFreshMailbox()}
                disabled={isCreatingMailbox}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-rose-100 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 font-semibold shadow-xs transition-colors"
              >
                <span>New Address</span>
              </button>
            </div>
          </div>
        )}

        {/* Central Email Address Display Box */}
        <div className="relative mb-5 group">
          <div className="flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border-2 border-slate-200 dark:border-slate-800/90 focus-within:border-indigo-500 transition-all">
            <div className="min-w-0 flex-1 flex items-center gap-3">
              {isCreatingMailbox ? (
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-sm font-medium py-1 animate-pulse">
                  <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin shrink-0" />
                  <span>Generating temporary address...</span>
                </div>
              ) : email ? (
                <span
                  id="temporary-email-address-display"
                  onClick={copyEmail}
                  className="font-mono text-base sm:text-lg md:text-xl font-bold text-slate-900 dark:text-white tracking-tight truncate cursor-pointer select-all hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  title="Click to copy"
                >
                  {email}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => createFreshMailbox()}
                  className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Click to Generate Address</span>
                </button>
              )}
            </div>

            {/* Quick Copy Icon inside the input area */}
            <button
              type="button"
              id="quick-copy-icon-btn"
              onClick={copyEmail}
              disabled={!email || isCreatingMailbox}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-all shrink-0 flex items-center gap-1.5 shadow-xs"
              aria-label="Copy email address"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Primary Action Buttons Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          {/* 1. Main Copy Button */}
          <button
            type="button"
            id="main-copy-email-btn"
            onClick={copyEmail}
            disabled={!email || isCreatingMailbox}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 shadow-sm shadow-indigo-600/20 disabled:opacity-50 transition-all"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy</span>
              </>
            )}
          </button>

          {/* 2. Refresh Button (does not delete or create mailbox) */}
          <button
            type="button"
            id="main-refresh-inbox-btn"
            onClick={handleRefresh}
            disabled={isLoadingInbox || isRefreshingManual || !email}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700/90 border border-slate-200 dark:border-slate-700/80 transition-all disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 text-slate-500 dark:text-slate-400 ${
                isLoadingInbox || isRefreshingManual ? 'animate-spin text-indigo-500' : ''
              }`}
            />
            <span>Refresh</span>
          </button>

          {/* 3. New Email Button */}
          <button
            type="button"
            id="main-new-email-btn"
            onClick={onOpenNewEmailModal}
            disabled={isCreatingMailbox}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700/90 border border-slate-200 dark:border-slate-700/80 transition-all disabled:opacity-50"
          >
            <Plus className="w-4 h-4 text-indigo-500" />
            <span>New Email</span>
          </button>

          {/* 4. QR Code & Options Menu */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              id="qr-code-open-btn"
              onClick={onOpenQrModal}
              disabled={!email}
              className="flex-1 flex items-center justify-center gap-1.5 py-3 px-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700/90 border border-slate-200 dark:border-slate-700/80 transition-all disabled:opacity-50"
              title="Show QR code for mobile scanning"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>QR Code</span>
            </button>
            <button
              type="button"
              id="custom-email-open-btn"
              onClick={onOpenCustomModal}
              className="p-3 rounded-xl text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-all"
              title="Customize username and domain"
              aria-label="Customize username and domain"
            >
              <Sliders className="w-4 h-4" />
            </button>
            <button
              type="button"
              id="delete-mailbox-open-btn"
              onClick={onOpenDeleteModal}
              className="p-3 rounded-xl text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200 dark:border-rose-900/60 transition-all"
              title="Permanently delete mailbox"
              aria-label="Permanently delete mailbox"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Footer info: last refresh time & live listening status */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Last refreshed: {formatTime(lastRefreshed)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            <span>Auto-refreshing & real-time Mercure SSE active</span>
          </div>
        </div>
      </div>
    </section>
  );
};
