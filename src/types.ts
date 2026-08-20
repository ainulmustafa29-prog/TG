export interface EmailAddress {
  address: string;
  name: string;
}

export interface DomainItem {
  id: string;
  domain: string;
  isActive: boolean;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DomainsResponse {
  'hydra:member': DomainItem[];
  'hydra:totalItems': number;
}

export interface AccountItem {
  id: string;
  address: string;
  quota: number;
  used: number;
  isDisabled: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TokenResponse {
  token: string;
  id: string;
}

export interface MessageSummary {
  id: string;
  accountId: string;
  msgid: string;
  from: EmailAddress;
  to: EmailAddress[];
  subject: string;
  intro: string;
  seen: boolean;
  isDeleted: boolean;
  hasAttachments: boolean;
  size: number;
  downloadUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface MessagesResponse {
  'hydra:member': MessageSummary[];
  'hydra:totalItems': number;
}

export interface AttachmentItem {
  id: string;
  filename: string;
  contentType: string;
  disposition: string;
  transferEncoding: string;
  related: boolean;
  size: number;
  downloadUrl: string;
}

export interface MessageDetail extends Omit<MessageSummary, 'intro'> {
  intro?: string;
  text?: string;
  html?: string[] | string;
  attachments: AttachmentItem[];
}

export interface SavedSession {
  accountId: string;
  address: string;
  password?: string;
  token: string;
  savedAt: number;
}

export type ConnectionStatus = 'connecting' | 'active' | 'offline' | 'error';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
  timestamp: number;
}

export type ThemeMode = 'light' | 'dark' | 'system';
