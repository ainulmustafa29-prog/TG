import React from 'react';
import {
  Inbox,
  RefreshCw,
  Plus,
  Paperclip,
  Clock,
  Mail,
  MailOpen,
  Trash2,
  Sparkles,
  ChevronRight,
  Shield,
  AlertCircle,
} from 'lucide-react';
import { useMailbox } from '../context/MailboxContext';
import { MessageSummary } from '../types';

interface LiveInboxProps {
  onOpenNewEmailModal: () => void;
}

export const LiveInbox: React.FC<LiveInboxProps> = ({ onOpenNewEmailModal }) => {
  const {
    messages,
    totalMessages,
    unreadCount,
    isLoadingInbox,
    isOpeningMessage,
    status,
    statusText,
    refreshInbox,
    retryConnection,
    selectMessage,
    deleteCurrentMessage,
    lastRefreshed,
    email,
  } = useMailbox();

  const handleRefresh = async () => {
    await refreshInbox(true);
  };

  const formatRelativeTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffSec = Math.floor(diffMs / 1000);
      const diffMin = Math.floor(diffSec / 60);
      const diffHour = Math.floor(diffMin / 60);

      if (diffSec < 45) return 'Just now';
      if (diffMin < 60) return `${diffMin}m ago`;
      if (diffHour < 24) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const handleDeleteItem = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await deleteCurrentMessage(id);
  };

  return (
    <section
      id="live-inbox-section"
      className="w-full mb-12"
      aria-label="Temporary Mailbox Live Inbox"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xl shadow-slate-200/40 dark:shadow-none overflow-hidden transition-all">
        {/* Inbox Header Bar */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <Inbox className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Inbox
                </h2>
                <span className="text-slate-400 text-sm font-medium">·</span>
                <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
                  {totalMessages === 1 ? '1 message' : `${totalMessages} messages`}
                </span>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-600 text-white shadow-xs">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Real-time automatic sync with Mail.tm API
              </p>
            </div>
          </div>

          {/* Header Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              id="inbox-refresh-btn"
              onClick={handleRefresh}
              disabled={isLoadingInbox}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700/90 border border-slate-200 dark:border-slate-700 transition-all disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-slate-500 ${
                  isLoadingInbox ? 'animate-spin text-indigo-500' : ''
                }`}
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              id="inbox-new-email-btn"
              onClick={onOpenNewEmailModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-all shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Email</span>
            </button>
          </div>
        </div>

        {/* Message List, Loading, Error, or Empty State */}
        {isLoadingInbox && messages.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-10 h-10 border-3 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Loading inbox...
            </p>
          </div>
        ) : status === 'error' && messages.length === 0 ? (
          /* Error State */
          <div id="error-inbox-view" className="py-12 px-6 text-center">
            <div className="w-14 h-14 rounded-3xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/80 flex items-center justify-center text-rose-600 dark:text-rose-400 mx-auto mb-3">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
              Connection Issue
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-5">
              {statusText || 'Unable to communicate with Mail.tm API.'}
            </p>
            <button
              type="button"
              onClick={() => retryConnection()}
              className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Connection</span>
            </button>
          </div>
        ) : messages.length === 0 ? (
          /* Empty Inbox View */
          <div id="empty-inbox-view" className="py-14 px-6 text-center">
            <div className="relative w-16 h-16 mx-auto mb-4">
              <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 flex items-center justify-center text-slate-400 dark:text-slate-500 shadow-inner">
                <Mail className="w-8 h-8 stroke-1" />
              </div>
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-indigo-500"></span>
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
              Your inbox is empty
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed mb-6">
              Emails sent to your temporary address will appear here automatically.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                id="empty-inbox-refresh-btn"
                onClick={handleRefresh}
                disabled={isLoadingInbox}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 border border-indigo-200/80 dark:border-indigo-800/80 transition-all inline-flex items-center gap-2 shadow-xs"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isLoadingInbox ? 'animate-spin' : ''}`}
                />
                <span>Refresh Inbox</span>
              </button>
            </div>
          </div>
        ) : (
          /* Actual Message List */
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {messages.map((message) => {
              const isUnread = !message.seen;
              return (
                <div
                  key={message.id}
                  id={`message-item-${message.id}`}
                  onClick={() => selectMessage(message.id)}
                  className={`p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer transition-colors group ${
                    isUnread
                      ? 'bg-indigo-50/40 dark:bg-indigo-950/20 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/30'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  {/* Left Indicator & Sender */}
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    {/* Unread dot or icon */}
                    <div className="pt-0.5 shrink-0">
                      {isUnread ? (
                        <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                          <Mail className="w-3.5 h-3.5" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center">
                          <MailOpen className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className={`text-sm truncate ${
                            isUnread
                              ? 'font-bold text-slate-900 dark:text-white'
                              : 'font-semibold text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {message.from.name || message.from.address}
                        </span>

                        <span className="text-xs text-slate-400 font-mono hidden sm:inline truncate">
                          &lt;{message.from.address}&gt;
                        </span>

                        {isUnread && (
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                            NEW
                          </span>
                        )}
                      </div>

                      {/* Subject */}
                      <h4
                        className={`text-sm tracking-tight truncate mb-1 ${
                          isUnread
                            ? 'font-bold text-slate-900 dark:text-white'
                            : 'font-normal text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {message.subject || '(No Subject)'}
                      </h4>

                      {/* Intro Preview */}
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-xl">
                        {message.intro || 'No text preview available'}
                      </p>
                    </div>
                  </div>

                  {/* Right Side: Attachments, Date, Delete Action */}
                  <div className="flex items-center gap-3 shrink-0 text-right">
                    {message.hasAttachments && (
                      <span
                        className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        title="Has attachments"
                      >
                        <Paperclip className="w-4 h-4" />
                      </span>
                    )}

                    <span className="text-xs text-slate-400 font-medium whitespace-nowrap">
                      {formatRelativeTime(message.createdAt)}
                    </span>

                    {/* Delete action */}
                    <button
                      type="button"
                      onClick={(e) => handleDeleteItem(e, message.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 opacity-0 group-hover:opacity-100 transition-all"
                      title="Delete email"
                      aria-label="Delete email"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 transition-colors" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
