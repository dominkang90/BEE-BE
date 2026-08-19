import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type?: 'success' | 'warning' | 'info';
  message: string;
  subMessage?: string;
}

interface ToastNotificationProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({
  toasts,
  onDismiss,
}) => {
  return (
    <div 
      className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-60 flex flex-col gap-2 max-w-sm w-full pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const isSuccess = t.type === 'success' || !t.type;
          const isWarning = t.type === 'warning';

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="pointer-events-auto bg-white/95 backdrop-blur-md border border-[#EFE9DD] rounded-2xl p-3.5 shadow-xl flex items-start gap-3 select-none"
            >
              <div className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                isSuccess ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                isWarning ? 'bg-amber-50 text-amber-800 border border-amber-200' :
                'bg-blue-50 text-blue-700 border border-blue-200'
              }`}>
                {isSuccess ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : isWarning ? (
                  <AlertCircle className="w-4 h-4" />
                ) : (
                  <Info className="w-4 h-4" />
                )}
              </div>

              <div className="flex-1 min-w-0 pr-1">
                <p className="text-xs font-bold text-stone-900 leading-tight">
                  {t.message}
                </p>
                {t.subMessage && (
                  <p className="text-[11px] text-stone-500 font-medium mt-0.5 leading-normal">
                    {t.subMessage}
                  </p>
                )}
              </div>

              <button
                onClick={() => onDismiss(t.id)}
                className="w-5 h-5 rounded-lg text-stone-400 hover:text-stone-700 flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="알림 닫기"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
