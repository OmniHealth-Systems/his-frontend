import { createContext, useContext } from 'react';

export const NotificationContext = createContext(null);

let notifyGlobal = () => {};

export const setGlobalNotifier = (fn) => {
  notifyGlobal = fn;
};

export const emitNotification = (message, type = 'info') => {
  notifyGlobal(message, type);
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    return {
      addNotification: emitNotification,
      removeNotification: () => {},
    };
  }
  return context;
};
