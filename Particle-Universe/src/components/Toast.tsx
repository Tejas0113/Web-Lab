/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export interface ToastMessage {
  id: string;
  text: string;
  icon?: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      id="toast-notification-container"
      className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="editorial-panel px-4 py-2.5 flex items-center gap-2.5 text-xs text-[#111111] animate-in slide-in-from-bottom-2 duration-200 pointer-events-auto cursor-pointer"
          onClick={() => onDismiss(toast.id)}
        >
          {toast.icon && <span className="text-sm">{toast.icon}</span>}
          <span className="font-mono text-[11px] font-medium tracking-wide">{toast.text}</span>
          <span className="text-[10px] font-sans uppercase font-bold text-[#888888] ml-2">×</span>
        </div>
      ))}
    </div>
  );
};
