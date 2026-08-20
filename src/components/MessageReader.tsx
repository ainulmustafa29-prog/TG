import React, { useState, useMemo } from 'react';
import DOMPurify from 'dompurify';
import {
  ArrowLeft,
  Calendar,
  Download,
  FileText,
  Paperclip,
  Trash2,
  User,
  ShieldCheck,
  Code,
  FileCode,
  ExternalLink,
} from 'lucide-react';
import { useMailbox } from '../context/MailboxContext';
import { AttachmentItem } from '../types';

interface MessageReaderProps {
  onBack: () => void;
}

export const MessageReader: React.FC<MessageReaderProps> = ({ onBack }) => {
  const { selectedMessage, deleteCurrentMessage, isDeletingMessage, token, addToast } = useMailbox();
  const [viewMode, setViewMode] = useState<'html' | 'text'>('html');

  if (!selectedMessage) return null;

  // Format creation date
  const formattedDate = useMemo(() => {
    try {
      const d = new Date(selectedMessage.createdAt);
      return d.toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return selectedMessage.createdAt;
    }
  }, [selectedMessage.createdAt]);

  // Extract and safely sanitize HTML using DOMPurify
  const rawHtml = useMemo(() => {
    if (Array.isArray(selectedMessage.html)) {
      return selectedMessage.html.join('');
    }
    return selectedMessage.html || '';
  }, [selectedMessage.html]);

  const sanitizedHtml = useMemo(() => {
    if (!rawHtml) return '';
    return DOMPurify.sanitize(rawHtml, {
      USE_PROFILES: { html: true },
      FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form', 'input', 'button'],
      FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur'],
    });
  }, [rawHtml]);

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const handleDelete = async () => {
    await deleteCurrentMessage(selectedMessage.id);
    onBack();
  };

  // Safe attachment download
  const handleDownloadAttachment = (attachment: AttachmentItem) => {
    const rawUrl = attachment.downloadUrl || '';
    const downloadUrl = `/api/attachment?url=${encodeURIComponent(rawUrl)}`;

    if (token) {
      addToast('Downloading attachment...', 'info');
      fetch(downloadUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((res) => {
          if (!res.ok) throw new Error('Download failed');
          return res.blob();
        })
        .then((blob) => {
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.style.display = 'none';
          a.href = url;
          a.download = attachment.filename || 'attachment';
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
          addToast('Attachment downloaded', 'success');
        })
        .catch(() => {
          addToast('Could not download attachment.', 'error');
        });
    }
  };

  const hasHtml = Boolean(rawHtml && rawHtml.trim().length > 0);
  const plainText = selectedMessage.text || selectedMessage.intro || 'No text body provided.';

  return (
    <div
      id="message-reader-view"
      className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-5 sm:p-7 transition-all animate-in fade-in duration-200"
    >
      {/* Top Header Actions */}
      <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800 mb-6">
        <button
          type="button"
          id="reader-back-btn"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition-colors shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Inbox</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Toggle HTML / Plain text */}
          {hasHtml && (
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300">
              <button
                type="button"
                onClick={() => setViewMode('html')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  viewMode === 'html'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                HTML View
              </button>
              <button
                type="button"
                onClick={() => setViewMode('text')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  viewMode === 'text'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Plain Text
              </button>
            </div>
          )}

          {/* Delete email */}
          <button
            type="button"
            id="reader-delete-email-btn"
            onClick={handleDelete}
            disabled={isDeletingMessage}
            className="p-2 sm:px-3 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200 dark:border-rose-900/60 transition-colors flex items-center gap-1.5"
            title="Delete this message"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Delete</span>
          </button>
        </div>
      </div>

      {/* Message Meta Info */}
      <div className="space-y-3 mb-6 bg-slate-50 dark:bg-slate-950/50 p-4 sm:p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight break-words">
          {selectedMessage.subject || '(No Subject)'}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
          {/* Sender */}
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-slate-900 dark:text-white truncate">
                {selectedMessage.from.name || selectedMessage.from.address}
              </div>
              <div className="text-slate-500 dark:text-slate-400 font-mono text-xs truncate select-all">
                {selectedMessage.from.address}
              </div>
            </div>
          </div>

          {/* Date & Recipient */}
          <div className="flex items-start gap-2.5 sm:justify-end">
            <div className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <div className="font-medium text-slate-700 dark:text-slate-300">
                {formattedDate}
              </div>
              <div className="text-slate-400 text-xs truncate">
                To: {selectedMessage.to?.map((t) => t.address).join(', ') || 'Me'}
              </div>
            </div>
          </div>
        </div>

        {/* Sanitization Notice */}
        <div className="flex items-center gap-2 pt-2 text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-200/60 dark:border-slate-800/60">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span>Rendered securely with DOMPurify sanitization. Scripts and dangerous actions are blocked.</span>
        </div>
      </div>

      {/* Attachments Section if present */}
      {selectedMessage.attachments && selectedMessage.attachments.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            <Paperclip className="w-4 h-4" />
            <span>Attachments ({selectedMessage.attachments.length})</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {selectedMessage.attachments.map((att) => (
              <div
                key={att.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-5 h-5 text-indigo-500 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {att.filename || 'attachment'}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                      {formatFileSize(att.size)} · {att.contentType}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownloadAttachment(att)}
                  className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors shrink-0"
                  title="Download attachment safely"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Email Body Viewer */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-950 min-h-[300px]">
        {viewMode === 'html' && hasHtml ? (
          <div
            className="p-5 sm:p-7 text-slate-900 dark:text-slate-100 prose dark:prose-invert max-w-none break-words overflow-x-auto selection:bg-indigo-500 selection:text-white"
            dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
          />
        ) : (
          <div className="p-5 sm:p-7 font-mono text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words leading-relaxed">
            {plainText}
          </div>
        )}
      </div>
    </div>
  );
};
