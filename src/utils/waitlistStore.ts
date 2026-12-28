// Clean adapter interface for Wave 3 waitlist signups.
// Today backed by localStorage preview so duplicate/invalid/success states work
// end-to-end with zero throwaway database. Swap `activeWaitlistAdapter` to a
// real POST /auth/waitlist or cloud backend adapter once verified.

export interface WaitlistSubmission {
  email: string;
  weeklyBrief: boolean;
  earlyAccess: boolean;
  tierInterest: 'analyst-pro' | 'civic-desk' | 'citizen-brief';
}

export type WaitlistResult =
  | { status: 'success'; email: string }
  | { status: 'already_subscribed'; email: string }
  | { status: 'invalid_email' };

export interface WaitlistAdapter {
  submit(payload: WaitlistSubmission): Promise<WaitlistResult>;
}

const STORAGE_KEY = 'kr_waitlist_preview_v3';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function readStoredEmails(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeStoredEmails(emails: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(emails));
  } catch {
    // Ignore quota / privacy errors
  }
}

const localPreviewAdapter: WaitlistAdapter = {
  async submit(payload: WaitlistSubmission): Promise<WaitlistResult> {
    const normalized = payload.email.trim().toLowerCase();
    if (!EMAIL_RE.test(normalized)) {
      return { status: 'invalid_email' };
    }
    const existing = readStoredEmails();
    if (existing.includes(normalized)) {
      return { status: 'already_subscribed', email: normalized };
    }
    writeStoredEmails([...existing, normalized]);
    return { status: 'success', email: normalized };
  },
};

export const activeWaitlistAdapter: WaitlistAdapter = localPreviewAdapter;
