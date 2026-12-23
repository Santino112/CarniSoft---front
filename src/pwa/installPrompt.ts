interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

type Listener = (evento: BeforeInstallPromptEvent | null) => void;

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<Listener>();
let initialized = false;

const notify = () => listeners.forEach((l) => l(deferredPrompt));

export const initInstallPrompt = () => {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    notify();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notify();
  });
};

export const subscribeInstallPrompt = (listener: Listener) => {
  listeners.add(listener);
  listener(deferredPrompt);
  return () => { listeners.delete(listener); };
};

export const isStandaloneDisplayMode = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(display-mode: standalone)').matches;

export const promptInstallApp = async () => {
  if (!deferredPrompt) return null;

  const promptEvent = deferredPrompt;
  deferredPrompt = null;
  notify();

  await promptEvent.prompt();
  return promptEvent.userChoice;
};