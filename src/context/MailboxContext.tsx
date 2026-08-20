import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  clearSession,
  createNewMailbox,
  deleteAccount,
  deleteMessage,
  getCurrentAccount,
  getDomains,
  getMessage,
  getMessages,
  loadSession,
  markMessageAsRead,
  startRealtimeListener,
  stopRealtimeListener,
} from '../services/mailService';
import {
  ConnectionStatus,
  DomainItem,
  MessageDetail,
  MessageSummary,
  ThemeMode,
  ToastItem,
} from '../types';

interface MailboxContextType {
  email: string | null;
  accountId: string | null;
  token: string | null;
  status: ConnectionStatus;
  statusText: string;
  messages: MessageSummary[];
  totalMessages: number;
  unreadCount: number;
  selectedMessage: MessageDetail | null;
  isLoadingInbox: boolean;
  isCreatingMailbox: boolean;
  isOpeningMessage: boolean;
  isDeletingMessage: boolean;
  lastRefreshed: Date | null;
  availableDomains: DomainItem[];
  theme: ThemeMode;
  toasts: ToastItem[];
  copied: boolean;

  // Actions
  refreshInbox: (manual?: boolean) => Promise<void>;
  createFreshMailbox: (customUsername?: string, chosenDomain?: string) => Promise<boolean>;
  retryConnection: () => Promise<void>;
  selectMessage: (id: string) => Promise<void>;
  clearSelectedMessage: () => void;
  deleteCurrentMessage: (id: string) => Promise<boolean>;
  deleteCurrentAccount: () => Promise<boolean>;
  copyEmail: () => Promise<boolean>;
  setThemeMode: (mode: ThemeMode) => void;
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
}

const MailboxContext = createContext<MailboxContextType | null>(null);

export const MailboxProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [email, setEmail] = useState<string | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [statusText, setStatusText] = useState<string>('Connecting to Mail.tm...');
  const [messages, setMessages] = useState<MessageSummary[]>([]);
  const [totalMessages, setTotalMessages] = useState<number>(0);
  const [selectedMessage, setSelectedMessage] = useState<MessageDetail | null>(null);
  const [availableDomains, setAvailableDomains] = useState<DomainItem[]>([]);

  const [isLoadingInbox, setIsLoadingInbox] = useState<boolean>(false);
  const [isCreatingMailbox, setIsCreatingMailbox] = useState<boolean>(false);
  const [isOpeningMessage, setIsOpeningMessage] = useState<boolean>(false);
  const [isDeletingMessage, setIsDeletingMessage] = useState<boolean>(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('tempmal_theme');
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    } catch {
      // ignore
    }
    return 'system';
  });

  const eventSourceRef = useRef<EventSource | null>(null);
  const tokenRef = useRef<string | null>(null);
  tokenRef.current = token;
  const messagesCountRef = useRef<number>(0);
  messagesCountRef.current = messages.length;
  const isPollingRef = useRef<boolean>(false);
  const pollingBackoffRef = useRef<number>(0);

  // Toast helper
  const addToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newToast: ToastItem = { id, message, type, timestamp: Date.now() };
    setToasts((prev) => [...prev.slice(-4), newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Theme application
  const applyTheme = useCallback((mode: ThemeMode) => {
    const root = document.documentElement;
    const isDark =
      mode === 'dark' ||
      (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setTheme(mode);
    try {
      localStorage.setItem('tempmal_theme', mode);
    } catch {
      // ignore
    }
    applyTheme(mode);
  }, [applyTheme]);

  useEffect(() => {
    applyTheme(theme);
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (theme === 'system') {
        applyTheme('system');
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme, applyTheme]);

  // Load available domains list
  useEffect(() => {
    getDomains()
      .then((domains) => setAvailableDomains(domains))
      .catch(() => {
        // will retry when needed
      });
  }, []);

  // Refresh inbox
  const refreshInbox = useCallback(
    async (manual = false) => {
      const currentToken = tokenRef.current;
      if (!currentToken) return;

      if (isPollingRef.current) return;
      isPollingRef.current = true;
      if (manual) setIsLoadingInbox(true);

      try {
        const { messages: newMessages, total } = await getMessages(currentToken, 1);
        
        // Detect if any brand new message arrived
        if (newMessages.length > messagesCountRef.current && messagesCountRef.current > 0) {
          addToast('New email received', 'success');
        }

        setMessages(newMessages);
        setTotalMessages(total);
        setLastRefreshed(new Date());
        setStatus('active');
        setStatusText('Active');
        pollingBackoffRef.current = 0;

        if (manual) {
          addToast('Inbox refreshed', 'info');
        }
      } catch (err: unknown) {
        const error = err as { statusCode?: number; userMessage?: string };
        if (error.statusCode === 401) {
          // Session expired
          clearSession();
          setStatus('offline');
          setStatusText('Session expired');
        } else if (error.statusCode === 429) {
          // Rate limit backoff
          pollingBackoffRef.current = Date.now() + 20000;
          if (manual) {
            addToast('Service busy, retrying in a few moments', 'info');
          }
        } else {
          // Transient failure - only show error on explicit manual refresh, keep mailbox alive
          if (manual) {
            addToast('Could not refresh inbox right now', 'error');
          }
        }
      } finally {
        isPollingRef.current = false;
        if (manual) setIsLoadingInbox(false);
      }
    },
    [addToast]
  );

  // Setup Real-time SSE / Polling for account
  const setupRealtime = useCallback(
    (accId: string) => {
      if (eventSourceRef.current) {
        stopRealtimeListener(eventSourceRef.current);
        eventSourceRef.current = null;
      }

      const sse = startRealtimeListener(
        accId,
        () => {
          // SSE message received
          refreshInbox(false);
        },
        () => {
          // SSE error, fallback will take care
        }
      );

      eventSourceRef.current = sse;
    },
    [refreshInbox]
  );

  // Create fresh mailbox
  const createFreshMailbox = useCallback(
    async (customUsername?: string, chosenDomain?: string): Promise<boolean> => {
      setIsCreatingMailbox(true);
      setStatus('connecting');
      setStatusText('Creating your temporary email...');

      // Stop old listener
      if (eventSourceRef.current) {
        stopRealtimeListener(eventSourceRef.current);
        eventSourceRef.current = null;
      }

      try {
        const result = await createNewMailbox(customUsername, chosenDomain);
        setEmail(result.account.address);
        setAccountId(result.account.id);
        setToken(result.token);
        tokenRef.current = result.token;
        setSelectedMessage(null);
        setMessages([]);
        setTotalMessages(0);
        setStatus('active');
        setStatusText('Active');
        setLastRefreshed(new Date());

        addToast('New email created', 'success');

        // Setup real-time listener
        setupRealtime(result.account.id);
        return true;
      } catch (err: unknown) {
        const error = err as { userMessage?: string };
        setStatus('error');
        setStatusText('Unable to create email');
        addToast(error.userMessage || 'Unable to create email', 'error');
        return false;
      } finally {
        setIsCreatingMailbox(false);
      }
    },
    [addToast, setupRealtime]
  );

  // Retry connection / recovery function
  const retryConnection = useCallback(async () => {
    setStatus('connecting');
    setStatusText('Reconnecting to Mail.tm...');

    // If availableDomains is empty, attempt reloading domains
    try {
      const domains = await getDomains();
      setAvailableDomains(domains);
    } catch {
      // ignore
    }

    const currentToken = tokenRef.current;
    if (currentToken) {
      try {
        await refreshInbox(true);
        return;
      } catch {
        // If refresh fails on existing token, generate fresh mailbox
      }
    }

    // Try creating a fresh mailbox if no valid token
    await createFreshMailbox();
  }, [refreshInbox, createFreshMailbox]);

  // Initial Session Restoration / Mailbox Creation
  useEffect(() => {
    let isMounted = true;

    async function initSession() {
      setStatus('connecting');
      setStatusText('Connecting to Mail.tm...');

      const saved = loadSession();
      if (saved && saved.token && saved.address && saved.accountId) {
        try {
          // Verify with GET /me
          const account = await getCurrentAccount(saved.token);
          if (!isMounted) return;

          setEmail(account.address);
          setAccountId(account.id);
          setToken(saved.token);
          tokenRef.current = saved.token;
          setStatus('active');
          setStatusText('Active');

          setupRealtime(account.id);

          // Fetch inbox
          const { messages: initialMessages, total } = await getMessages(saved.token, 1);
          if (isMounted) {
            setMessages(initialMessages);
            setTotalMessages(total);
            setLastRefreshed(new Date());
          }
          return;
        } catch {
          // Saved session invalid or expired -> clear and generate fresh
          clearSession();
        }
      }

      if (!isMounted) return;
      // If no valid saved session, generate a fresh one
      await createFreshMailbox();
    }

    initSession();

    return () => {
      isMounted = false;
      if (eventSourceRef.current) {
        stopRealtimeListener(eventSourceRef.current);
      }
    };
  }, []); // Run on mount

  // Conservative auto-refresh polling loop (10s interval, pauses when tab is hidden or backed off)
  // Keeps polling even after transient error so it auto-recovers as soon as network returns
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      if (Date.now() < pollingBackoffRef.current) return;
      if (tokenRef.current && status !== 'connecting') {
        refreshInbox(false);
      }
    }, 10000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && tokenRef.current) {
        refreshInbox(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [refreshInbox, status]);

  // Select / Open message
  const selectMessage = useCallback(
    async (id: string) => {
      const currentToken = tokenRef.current;
      if (!currentToken) return;

      setIsOpeningMessage(true);
      try {
        const detail = await getMessage(currentToken, id);
        setSelectedMessage(detail);

        // Mark read if unread
        if (!detail.seen) {
          await markMessageAsRead(currentToken, id);
          setMessages((prev) =>
            prev.map((msg) => (msg.id === id ? { ...msg, seen: true } : msg))
          );
        }
      } catch (err: unknown) {
        const error = err as { userMessage?: string };
        addToast(error.userMessage || 'Unable to open message', 'error');
      } finally {
        setIsOpeningMessage(false);
      }
    },
    [addToast]
  );

  const clearSelectedMessage = useCallback(() => {
    setSelectedMessage(null);
  }, []);

  // Delete message
  const deleteCurrentMessage = useCallback(
    async (id: string): Promise<boolean> => {
      const currentToken = tokenRef.current;
      if (!currentToken) return false;

      setIsDeletingMessage(true);
      try {
        await deleteMessage(currentToken, id);
        setMessages((prev) => prev.filter((m) => m.id !== id));
        setTotalMessages((prev) => Math.max(0, prev - 1));
        if (selectedMessage?.id === id) {
          setSelectedMessage(null);
        }
        addToast('Email deleted', 'info');
        return true;
      } catch (err: unknown) {
        const error = err as { userMessage?: string };
        addToast(error.userMessage || 'Unable to delete email', 'error');
        return false;
      } finally {
        setIsDeletingMessage(false);
      }
    },
    [addToast, selectedMessage]
  );

  // Delete account permanently
  const deleteCurrentAccount = useCallback(async (): Promise<boolean> => {
    const currentToken = tokenRef.current;
    const currentAccId = accountId;
    if (!currentToken || !currentAccId) return false;

    try {
      await deleteAccount(currentToken, currentAccId);
      clearSession();
      // Generate a new clean mailbox
      await createFreshMailbox();
      addToast('Mailbox deleted and reset', 'info');
      return true;
    } catch {
      clearSession();
      await createFreshMailbox();
      return true;
    }
  }, [accountId, createFreshMailbox, addToast]);

  // Copy email address to clipboard
  const copyEmail = useCallback(async (): Promise<boolean> => {
    if (!email) return false;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        // Fallback for older/restricted environments
        const textArea = document.createElement('textarea');
        textArea.value = email;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }

      setCopied(true);
      addToast('Email copied!', 'success');
      setTimeout(() => setCopied(false), 2500);
      return true;
    } catch {
      addToast('Please copy the email address manually.', 'error');
      return false;
    }
  }, [email, addToast]);

  const unreadCount = messages.filter((m) => !m.seen).length;

  return (
    <MailboxContext.Provider
      value={{
        email,
        accountId,
        token,
        status,
        statusText,
        messages,
        totalMessages,
        unreadCount,
        selectedMessage,
        isLoadingInbox,
        isCreatingMailbox,
        isOpeningMessage,
        isDeletingMessage,
        lastRefreshed,
        availableDomains,
        theme,
        toasts,
        copied,
        refreshInbox,
        createFreshMailbox,
        retryConnection,
        selectMessage,
        clearSelectedMessage,
        deleteCurrentMessage,
        deleteCurrentAccount,
        copyEmail,
        setThemeMode,
        addToast,
        removeToast,
      }}
    >
      {children}
    </MailboxContext.Provider>
  );
};

export function useMailbox(): MailboxContextType {
  const context = useContext(MailboxContext);
  if (!context) {
    throw new Error('useMailbox must be used within a MailboxProvider');
  }
  return context;
}
