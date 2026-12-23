import { useEffect, useState } from 'react';
import { subscribeInstallPrompt, promptInstallApp, isStandaloneDisplayMode } from './installPrompt';

export const useInstallPrompt = () => {
  const [disponible, setDisponible] = useState(false);

  useEffect(() => subscribeInstallPrompt((evento) => setDisponible(evento !== null)), []);

  return {
    puedeInstalar: disponible && !isStandaloneDisplayMode(),
    instalar: promptInstallApp,
  };
};