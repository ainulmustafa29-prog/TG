import {
  AccountItem,
  DomainItem,
  DomainsResponse,
  MessageDetail,
  MessagesResponse,
  MessageSummary,
  SavedSession,
  TokenResponse,
} from '../types';

// Mail.tm API Base & Endpoints (proxied via Express backend for 100% reliable CORS and zero-block delivery)
const API_BASE = '/api';
const MERCURE_HUB = 'https://mercure.mail.tm/.well-known/mercure';
const SESSION_KEY = 'tempmal_session_v1';

// Known active fallback domains from Mail.tm in case /domains lookup is rate-limited
const DEFAULT_FALLBACK_DOMAINS: DomainItem[] = [
  { id: 'dom-emalupe', domain: 'emalupe.com', isActive: true, isPrivate: false, createdAt: '', updatedAt: '' },
  { id: 'dom-biyac', domain: 'biyac.com', isActive: true, isPrivate: false, createdAt: '', updatedAt: '' },
  { id: 'dom-kuaidi2', domain: 'kuaidi2.com', isActive: true, isPrivate: false, createdAt: '', updatedAt: '' },
  { id: 'dom-vintomaper', domain: 'vintomaper.biz', isActive: true, isPrivate: false, createdAt: '', updatedAt: '' },
];

export class MailServiceError extends Error {
  statusCode?: number;
  userMessage: string;

  constructor(userMessage: string, statusCode?: number) {
    super(userMessage);
    this.name = 'MailServiceError';
    this.statusCode = statusCode;
    this.userMessage = userMessage;
  }
}

/**
 * Maps HTTP status codes to user-friendly messages as requested by spec
 */
export function getFriendlyErrorMessage(status?: number, customDetail?: string): string {
  if (customDetail && customDetail.length > 3) return customDetail;
  switch (status) {
    case 400:
      return 'Invalid request parameters. Please try again.';
    case 401:
      return 'Temporary mailbox session expired. Creating a new one...';
    case 404:
      return 'The requested mailbox or message could not be found.';
    case 422:
      return 'This temporary email address is already taken. Retrying...';
    case 429:
      return 'Mail.tm rate limit reached. Waiting a moment to generate your email...';
    case 500:
    case 502:
    case 503:
      return 'Temporary email server is currently busy. Please try again shortly.';
    default:
      return 'Unable to connect to email service. Please check your connection and retry.';
  }
}

/**
 * Generate a random alphanumeric string for usernames and passwords
 */
export function generateRandomString(length = 8): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  try {
    const cryptoObj = typeof window !== 'undefined'
      ? (window.crypto || (window as unknown as { msCrypto?: Crypto }).msCrypto)
      : null;
    if (cryptoObj && cryptoObj.getRandomValues) {
      const values = new Uint8Array(length);
      cryptoObj.getRandomValues(values);
      for (let i = 0; i < length; i++) {
        result += chars[values[i] % chars.length];
      }
      return result;
    }
  } catch {
    // Fall back to Math.random
  }

  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Generate a random secure password compliant with Mail.tm requirements
 */
export function generateSecurePassword(length = 16): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%';
  let result = 'P@ss';
  for (let i = 0; i < length - 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Fetch available domains from Mail.tm with fallback
 */
export async function getDomains(): Promise<DomainItem[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(`${API_BASE}/domains?page=1`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      const rawList: DomainItem[] = Array.isArray(data) ? data : (data['hydra:member'] || []);
      const activeDomains = rawList.filter((d) => d.isActive !== false);
      if (activeDomains.length > 0) {
        return activeDomains;
      }
    }
  } catch {
    // Network or abort, safely fallback
  }

  // Always return active fallback domains so UI never gets stuck
  return DEFAULT_FALLBACK_DOMAINS;
}

/**
 * Create a new account on Mail.tm
 */
export async function createAccount(address: string, password: string): Promise<AccountItem> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(`${API_BASE}/accounts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ address, password }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      let detailMsg = '';
      try {
        const errJson = await res.json();
        if (errJson.violations && errJson.violations[0]?.message) {
          detailMsg = `Email ${errJson.violations[0].message.toLowerCase()}`;
        } else if (errJson.detail) {
          detailMsg = errJson.detail;
        }
      } catch {
        // ignore
      }
      throw new MailServiceError(getFriendlyErrorMessage(res.status, detailMsg), res.status);
    }

    return await res.json();
  } catch (err: unknown) {
    if (err instanceof MailServiceError) throw err;
    throw new MailServiceError('Network connection issue when creating account.', 0);
  }
}

/**
 * Authenticate and obtain a Bearer token
 */
export async function getToken(address: string, password: string): Promise<TokenResponse> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(`${API_BASE}/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ address, password }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      let detailMsg = '';
      try {
        const errJson = await res.json();
        if (errJson.detail) detailMsg = errJson.detail;
      } catch {
        // ignore
      }
      throw new MailServiceError(getFriendlyErrorMessage(res.status, detailMsg), res.status);
    }

    return await res.json();
  } catch (err: unknown) {
    if (err instanceof MailServiceError) throw err;
    throw new MailServiceError('Unable to authenticate temporary mailbox session.', 0);
  }
}

/**
 * Verify currently authenticated account via GET /me
 */
export async function getCurrentAccount(token: string): Promise<AccountItem> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(`${API_BASE}/me`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new MailServiceError(getFriendlyErrorMessage(res.status), res.status);
    }

    return await res.json();
  } catch (err: unknown) {
    if (err instanceof MailServiceError) throw err;
    throw new MailServiceError('Session verification failed.', 0);
  }
}

/**
 * Fetch messages list for the current mailbox
 */
export async function getMessages(token: string, page = 1): Promise<{ messages: MessageSummary[]; total: number }> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);

    const res = await fetch(`${API_BASE}/messages?page=${page}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new MailServiceError(getFriendlyErrorMessage(res.status), res.status);
    }

    const data = await res.json();
    const messages = Array.isArray(data) ? data : (data['hydra:member'] || []);
    const total = typeof data['hydra:totalItems'] === 'number' ? data['hydra:totalItems'] : messages.length;
    return {
      messages,
      total,
    };
  } catch (err: unknown) {
    if (err instanceof MailServiceError) throw err;
    throw new MailServiceError('Unable to load inbox messages.', 0);
  }
}

/**
 * Fetch a single message detail with full text, HTML and attachments
 */
export async function getMessage(token: string, id: string): Promise<MessageDetail> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(`${API_BASE}/messages/${id}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new MailServiceError(getFriendlyErrorMessage(res.status), res.status);
    }

    return await res.json();
  } catch (err: unknown) {
    if (err instanceof MailServiceError) throw err;
    throw new MailServiceError('Unable to open email message.', 0);
  }
}

/**
 * Mark a message as read
 */
export async function markMessageAsRead(token: string, id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/messages/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/merge-patch+json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ seen: true }),
    });

    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Delete a message
 */
export async function deleteMessage(token: string, id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/messages/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok && res.status !== 204) {
      throw new MailServiceError(getFriendlyErrorMessage(res.status), res.status);
    }
    return true;
  } catch (err: unknown) {
    if (err instanceof MailServiceError) throw err;
    throw new MailServiceError('Unable to delete message.', 0);
  }
}

/**
 * Delete an entire Mail.tm account permanently
 */
export async function deleteAccount(token: string, accountId: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/accounts/${accountId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return res.ok || res.status === 204;
  } catch {
    return false;
  }
}

/**
 * Create a fresh temporary mailbox with automatic retry, domain failover & 429 backoff
 */
export async function createNewMailbox(customUsername?: string, chosenDomain?: string): Promise<{
  account: AccountItem;
  token: string;
  password?: string;
}> {
  // 1. Try atomic server-side provisioning endpoint first
  try {
    const res = await fetch('/api/mailbox/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ customUsername, chosenDomain }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.account && data.token) {
        saveSession({
          accountId: data.account.id,
          address: data.account.address,
          password: data.password,
          token: data.token,
          savedAt: Date.now(),
        });
        return {
          account: data.account,
          token: data.token,
          password: data.password,
        };
      }
    }
  } catch {
    // Fall back to direct step-by-step creation
  }

  // 2. Step-by-step creation fallback
  const domains = await getDomains();
  const domainList = chosenDomain
    ? [chosenDomain, ...domains.map((d) => d.domain).filter((d) => d !== chosenDomain)]
    : domains.map((d) => d.domain);

  let lastError: unknown = null;

  // Try up to 4 attempts with exponential backoff if rate limited
  for (let attempt = 0; attempt < Math.max(3, domainList.length); attempt++) {
    const domain = domainList[attempt % domainList.length];

    // Generate unique, collision-proof username
    const timeSuffix = Date.now().toString(36).slice(-5);
    const randSuffix = generateRandomString(6);
    const username = (customUsername && customUsername.trim().length >= 3)
      ? (attempt === 0
          ? customUsername.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '')
          : `${customUsername.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '')}_${randSuffix.slice(0, 4)}`)
      : `tmp_${timeSuffix}_${randSuffix}`;

    const address = `${username}@${domain}`;
    const password = generateSecurePassword(16);

    try {
      // Create account
      const account = await createAccount(address, password);

      // Short delay before getting token for server synchronization
      await new Promise((r) => setTimeout(r, 200));

      // Authenticate and retrieve token
      const tokenData = await getToken(address, password);

      // Store session safely in localStorage
      saveSession({
        accountId: account.id,
        address: account.address,
        password,
        token: tokenData.token,
        savedAt: Date.now(),
      });

      return {
        account,
        token: tokenData.token,
        password,
      };
    } catch (err: unknown) {
      lastError = err;
      const errorObj = err as { statusCode?: number };

      if (errorObj.statusCode === 429) {
        await new Promise((r) => setTimeout(r, 1200 + attempt * 800));
      } else {
        await new Promise((r) => setTimeout(r, 350));
      }
    }
  }

  if (lastError instanceof MailServiceError) throw lastError;
  throw new MailServiceError('Unable to generate temporary email address. Please click Retry.');
}

/**
 * Session persistence helper functions
 */
export function saveSession(session: SavedSession): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch (e) {
    console.warn('Could not save session to localStorage', e);
  }
}

export function loadSession(): SavedSession | null {
  try {
    const data = localStorage.getItem(SESSION_KEY);
    if (!data) return null;
    return JSON.parse(data) as SavedSession;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (e) {
    console.warn('Could not clear session', e);
  }
}

/**
 * Start real-time Mercure SSE listener for mailbox updates
 */
export function startRealtimeListener(
  accountId: string,
  onMessage: (data: unknown) => void,
  onError?: (err: Event) => void
): EventSource | null {
  try {
    const topic = encodeURIComponent(`/accounts/${accountId}`);
    const url = `${MERCURE_HUB}?topic=${topic}`;
    const eventSource = new EventSource(url);

    eventSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        onMessage(parsed);
      } catch {
        onMessage(event.data);
      }
    };

    if (onError) {
      eventSource.onerror = (err) => {
        onError(err);
      };
    }

    return eventSource;
  } catch {
    return null;
  }
}

export function stopRealtimeListener(eventSource: EventSource | null): void {
  if (eventSource) {
    try {
      eventSource.close();
    } catch {
      // ignore
    }
  }
}
