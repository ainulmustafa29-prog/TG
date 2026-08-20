import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  AtSign,
  Copy,
  Check,
  QrCode,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useMailbox } from '../context/MailboxContext';

interface ConfirmNewEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (deleteOld: boolean) => void;
  isProcessing: boolean;
}

export const ConfirmNewEmailModal: React.FC<ConfirmNewEmailModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isProcessing,
}) => {
  const [deleteOld, setDeleteOld] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isProcessing) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isProcessing, onClose]);

  if (!isOpen) return null;

  return (
    <div
      id="confirm-new-email-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={() => {
        if (!isProcessing) onClose();
      }}
    >
      <div
        id="confirm-new-email-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-800/80 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h3 id="modal-title" className="text-xl font-bold tracking-tight mb-2">
          Create a New Temporary Email?
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-5 leading-relaxed">
          Your current temporary mailbox will be replaced with a new mailbox.
          Any existing messages in this session will no longer be visible.
        </p>

        <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 mb-6 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <input
            type="checkbox"
            checked={deleteOld}
            onChange={(e) => setDeleteOld(e.target.checked)}
            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 dark:bg-slate-900 border-slate-300 dark:border-slate-700"
          />
          <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
            Permanently delete old Mail.tm account data on server
          </span>
        </label>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            id="cancel-new-email-btn"
            onClick={onClose}
            disabled={isProcessing}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            id="confirm-create-new-email-btn"
            onClick={() => onConfirm(deleteOld)}
            disabled={isProcessing}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-sm inline-flex items-center gap-2"
          >
            {isProcessing ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Creating new mailbox...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Create New Email</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

interface CustomEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CustomEmailModal: React.FC<CustomEmailModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { availableDomains, createFreshMailbox, isCreatingMailbox } = useMailbox();
  const [customUsername, setCustomUsername] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (availableDomains.length > 0 && !selectedDomain) {
      setSelectedDomain(availableDomains[0].domain);
    }
  }, [availableDomains, selectedDomain]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isCreatingMailbox) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isCreatingMailbox, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanUsername = customUsername.trim().toLowerCase();
    if (cleanUsername.length < 3) {
      setError('Username must be at least 3 characters long.');
      return;
    }
    if (!/^[a-z0-9._-]+$/.test(cleanUsername)) {
      setError('Only lowercase letters, numbers, dots, dashes, and underscores allowed.');
      return;
    }

    const domain = selectedDomain || availableDomains[0]?.domain;
    if (!domain) {
      setError('No active domain available.');
      return;
    }

    const success = await createFreshMailbox(cleanUsername, domain);
    if (success) {
      setCustomUsername('');
      onClose();
    }
  };

  return (
    <div
      id="custom-email-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={() => {
        if (!isCreatingMailbox) onClose();
      }}
    >
      <div
        id="custom-email-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-modal-title"
        className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
            <AtSign className="w-5 h-5" />
          </div>
          <button
            onClick={onClose}
            disabled={isCreatingMailbox}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h3 id="custom-modal-title" className="text-xl font-bold tracking-tight mb-2">
          Choose Custom Username & Domain
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-5 leading-relaxed">
          Select an available Mail.tm domain and customize your temporary email prefix.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Username Prefix
            </label>
            <input
              type="text"
              id="custom-username-input"
              value={customUsername}
              onChange={(e) => setCustomUsername(e.target.value)}
              placeholder="e.g. testuser42"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/90 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Select Active Domain
            </label>
            <select
              id="custom-domain-select"
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/90 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            >
              {availableDomains.map((d) => (
                <option key={d.id} value={d.domain}>
                  @{d.domain}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p className="text-xs text-rose-500 font-medium">{error}</p>
          )}

          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isCreatingMailbox}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="create-custom-mailbox-submit-btn"
              disabled={isCreatingMailbox || !customUsername.trim()}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2"
            >
              {isCreatingMailbox ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Creating...</span>
                </>
              ) : (
                <span>Create Mailbox</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface QrModalProps {
  isOpen: boolean;
  onClose: () => void;
  email: string | null;
}

export const QrCodeModal: React.FC<QrModalProps> = ({
  isOpen,
  onClose,
  email,
}) => {
  const { copyEmail, copied } = useMailbox();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !email) return null;

  // Use QuickChart / standard clean QR API or direct vector QR
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
    `mailto:${email}`
  )}&margin=10&color=1e293b`;

  return (
    <div
      id="qr-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        id="qr-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-modal-title"
        className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 animate-in zoom-in-95 duration-150 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end mb-2">
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
          <QrCode className="w-6 h-6" />
        </div>

        <h3 id="qr-modal-title" className="text-lg font-bold mb-1">
          Scan Temporary Email
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
          Scan this QR code with your mobile camera to quickly send an email or copy address.
        </p>

        <div className="p-3 bg-white rounded-2xl border border-slate-200 dark:border-slate-700 shadow-inner inline-block mx-auto mb-4">
          <img
            src={qrUrl}
            alt={`QR Code for ${email}`}
            width={200}
            height={200}
            className="rounded-lg"
            loading="eager"
          />
        </div>

        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-xs font-mono break-all text-slate-700 dark:text-slate-300 mb-4 select-all">
          {email}
        </div>

        <button
          onClick={copyEmail}
          className="w-full py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors inline-flex items-center justify-center gap-2 shadow-sm"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Copy Email Address</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  email: string | null;
}

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  email,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="delete-account-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        id="delete-account-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/70 border border-rose-200 dark:border-rose-800/80 flex items-center justify-center text-rose-600 dark:text-rose-400 mb-4">
          <Trash2 className="w-5 h-5" />
        </div>

        <h3 id="delete-modal-title" className="text-xl font-bold tracking-tight mb-2">
          Delete Mailbox Permanently?
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-3 leading-relaxed">
          This will permanently delete <span className="font-mono font-semibold text-slate-900 dark:text-white">{email}</span> from the Mail.tm server and clear all stored data.
        </p>
        <p className="text-xs text-rose-600 dark:text-rose-400 font-medium mb-6">
          This action cannot be undone. A new temporary mailbox will immediately be initialized.
        </p>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            id="confirm-delete-account-btn"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-sm"
          >
            Delete Permanently
          </button>
        </div>
      </div>
    </div>
  );
};
