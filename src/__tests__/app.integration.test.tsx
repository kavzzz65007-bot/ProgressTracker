import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { CONNECTION_UNAVAILABLE_MESSAGE } from '../services/integrationStatus';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

function setInputValue(
  input: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
  value: string
) {
  const proto =
    input instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : input instanceof HTMLSelectElement
      ? HTMLSelectElement.prototype
      : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('2027 Productivity Hub — Full Rendered UI Integration Tests', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeAll(() => {
    if (!window.localStorage || typeof window.localStorage.getItem !== 'function') {
      const store = new Map<string, string>();
      const memoryStorage: Storage = {
        get length() {
          return store.size;
        },
        clear() {
          store.clear();
        },
        getItem(key: string) {
          return store.get(key) ?? null;
        },
        key(index: number) {
          return Array.from(store.keys())[index] ?? null;
        },
        removeItem(key: string) {
          store.delete(key);
        },
        setItem(key: string, value: string) {
          store.set(key, String(value));
        },
      };
      Object.defineProperty(window, 'localStorage', {
        value: memoryStorage,
        configurable: true,
        writable: true,
      });
    }
    if (!HTMLElement.prototype.scrollIntoView) {
      HTMLElement.prototype.scrollIntoView = vi.fn();
    }
  });

  beforeEach(() => {
    window.localStorage.clear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  async function renderApp() {
    await act(async () => {
      root.render(<App />);
    });
  }

  async function clickTestId(testId: string) {
    const el = container.querySelector(`[data-testid="${testId}"]`) as HTMLElement | null;
    if (!el) throw new Error(`Missing element with data-testid="${testId}"`);
    await act(async () => {
      el.click();
    });
    return el;
  }

  it('logs in Dev Darshan starting at 0, exercises all pages, logs out, and verifies kaviyashree isolation', async () => {
    const consoleErrors: unknown[] = [];
    const origError = console.error;
    console.error = (...args: unknown[]) => {
      consoleErrors.push(args);
      origError(...args);
    };

    try {
      await renderApp();

      // 1. Login page displays Dev Darshan and kaviyashree (without exposing passwords)
      expect(container.textContent).toContain('2027 Productivity Hub');
      expect(container.textContent).toContain('Dev Darshan');
      expect(container.textContent).toContain('kaviyashree');
      expect(container.textContent).not.toContain('Dev@2007');
      expect(container.textContent).not.toContain('Kaviya@2007');

      // Login as Dev Darshan
      await clickTestId('select-person1');
      const passInput1 = container.querySelector('[data-testid="login-password"]') as HTMLInputElement;
      await act(async () => {
        setInputValue(passInput1, 'Dev@2007');
      });
      await clickTestId('login-submit');
      await act(async () => {
        await new Promise((r) => setTimeout(r, 20));
      });

      // 2. Dashboard checks (Dev Darshan starts at 0%)
      expect(container.textContent).toContain('Welcome back, Dev Darshan!');
      expect(container.textContent).toContain('0% Complete');
      expect(container.textContent).toContain('0/0 Tasks');
      expect(container.textContent).toContain('0/0 Habits');
      expect(container.textContent).not.toContain('kaviyashree');

      // Theme toggle & notifications
      await clickTestId('theme-toggle');
      await clickTestId('notifications-button');
      expect(container.textContent).toContain('Welcome, Dev Darshan!');

      // 3. Calendar page: switch to March 2027 and add a task
      await clickTestId('nav-calendar');
      await clickTestId('month-btn-2');
      expect(container.textContent).toContain('March 2027');
      await clickTestId('cal-day-2027-03-10');
      await clickTestId('calendar-add-task');

      const calTaskInput = container.querySelector(
        'input[placeholder*="Solve 2 Dynamic Programming"]'
      ) as HTMLInputElement;
      await act(async () => {
        setInputValue(calTaskInput, 'Dev Darshan March Milestone');
      });
      const calTaskForm = calTaskInput.closest('form')!;
      await act(async () => {
        calTaskForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });
      expect(container.textContent).toContain('Dev Darshan March Milestone');

      // 4. Daily Checklist page: add task
      await clickTestId('nav-checklist');
      const chkInput = container.querySelector(
        '[data-testid="checklist-title-input"]'
      ) as HTMLInputElement;
      await act(async () => {
        setInputValue(chkInput, 'Dev Darshan Daily Task');
      });
      const chkForm = chkInput.closest('form')!;
      await act(async () => {
        chkForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });
      expect(container.textContent).toContain('Dev Darshan Daily Task');

      // 5. Habit Tracker page (starts empty)
      await clickTestId('nav-habits');
      expect(container.textContent).toContain('2027 Habit Tracker');
      expect(container.textContent).toContain('No habits added yet.');

      // 6. LeetCode Tracker: 365-day heatmap + warning modal + manual entry
      await clickTestId('nav-leetcode');
      expect(container.textContent).toContain('0 problems logged across 0 active days');
      await clickTestId('sync-leetcode-btn');
      expect(container.textContent).toContain(CONNECTION_UNAVAILABLE_MESSAGE);
      const understoodBtn = Array.from(container.querySelectorAll('button')).find(
        (b) => b.textContent === 'Understood'
      )!;
      await act(async () => {
        understoodBtn.click();
      });

      // 7. GitHub & LinkedIn Trackers
      await clickTestId('nav-github');
      expect(container.textContent).toContain('GitHub Tracker — Dev Darshan');
      await clickTestId('nav-linkedin');
      expect(container.textContent).toContain('LinkedIn Tracker — Dev Darshan');

      // 8. Resume Analyzer: test invalid file upload error & good PDF upload
      await clickTestId('nav-resume');
      const fileInput = container.querySelector('[data-testid="resume-file-input"]') as HTMLInputElement;
      const badFile = new File(['abc'], 'bad.txt', { type: 'text/plain' });
      await act(async () => {
        Object.defineProperty(fileInput, 'files', { value: [badFile], configurable: true });
        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      });
      expect(container.querySelector('[data-testid="resume-upload-error"]')?.textContent).toContain(
        'Unsupported file format'
      );

      const goodPdf = new File(['%PDF-1.4 content'], 'Dev_Darshan_2027.pdf', {
        type: 'application/pdf',
      });
      await act(async () => {
        Object.defineProperty(fileInput, 'files', { value: [goodPdf], configurable: true });
        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      });
      expect(container.querySelector('[data-testid="uploaded-resume-name"]')?.textContent).toBe(
        'Dev_Darshan_2027.pdf'
      );

      // 9. AI Assistant Demo
      await clickTestId('nav-assistant');
      const chatInput = container.querySelector('[data-testid="chat-input"]') as HTMLInputElement;
      await act(async () => {
        setInputValue(chatInput, 'How is my daily productivity today?');
      });
      await clickTestId('chat-send-btn');
      await act(async () => {
        await new Promise((r) => setTimeout(r, 20));
      });
      expect(container.textContent).toContain('Dev Darshan');
      expect(container.textContent).not.toContain('kaviyashree');

      // 10. Goals & Settings
      await clickTestId('nav-goals');
      expect(container.textContent).toContain('No 2027 goals created yet.');
      await clickTestId('nav-settings');
      expect(container.textContent).toContain('phub_2027_v2::user::person1::workspace');

      // 11. Logout and login as kaviyashree — verify complete data isolation & 0% baseline
      await clickTestId('nav-logout');
      expect(container.textContent).toContain('Sign In to Your 2027 Workspace');

      await clickTestId('select-person2');
      const passInput2 = container.querySelector('[data-testid="login-password"]') as HTMLInputElement;
      await act(async () => {
        setInputValue(passInput2, 'Kaviya@2007');
      });
      await clickTestId('login-submit');
      await act(async () => {
        await new Promise((r) => setTimeout(r, 20));
      });

      expect(container.textContent).toContain('Welcome back, kaviyashree!');
      expect(container.textContent).toContain('0% Complete');
      expect(container.textContent).not.toContain('Dev Darshan March Milestone');
      expect(container.textContent).not.toContain('Dev Darshan Daily Task');

      await clickTestId('nav-resume');
      expect(container.textContent).toContain('No resume uploaded for kaviyashree yet.');
      expect(container.textContent).not.toContain('Dev_Darshan_2027.pdf');

      expect(consoleErrors).toHaveLength(0);
    } finally {
      console.error = origError;
    }
  });
});
