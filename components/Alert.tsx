import React, { useEffect } from 'react';
import { AlertMessage } from '../types';
import { AlertCircle, CheckCircle, Info, XCircle, X } from 'lucide-react';
import { Transition } from '@headlessui/react';

interface AlertProps {
  alert: AlertMessage | null;
  onClose: () => void;
}

const Alert: React.FC<AlertProps> = ({ alert, onClose }) => {
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000); // Auto-dismiss after 5 seconds
      return () => clearTimeout(timer);
    }
  }, [alert, onClose]);

  if (!alert) return null;

  const styles = {
    success: 'bg-emerald-50/90 text-emerald-900 border-emerald-200 shadow-emerald-500/10',
    error: 'bg-rose-50/90 text-rose-900 border-rose-200 shadow-rose-500/10',
    warning: 'bg-amber-50/90 text-amber-900 border-amber-200 shadow-amber-500/10',
    info: 'bg-sky-50/90 text-sky-900 border-sky-200 shadow-sky-500/10',
  };

  const icons = {
    success: CheckCircle,
    error: XCircle,
    warning: AlertCircle,
    info: Info,
  };

  const Icon = icons[alert.type];

  return (
    <Transition
      show={!!alert}
      as={React.Fragment}
      enter="transform ease-out duration-300 transition"
      enterFrom="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
      enterTo="translate-y-0 opacity-100 sm:translate-x-0"
      leave="transition ease-in duration-100"
      leaveFrom="opacity-100"
      leaveTo="opacity-0"
    >
      <div className={`fixed top-4 right-4 z-[9999] flex w-full max-w-sm overflow-hidden rounded-2xl border ${styles[alert.type]} shadow-xl backdrop-blur-md p-4`}>
        <div className="flex-shrink-0">
          <Icon className={`h-6 w-6 ${alert.type === 'success' ? 'text-emerald-500' :
              alert.type === 'error' ? 'text-rose-500' :
                alert.type === 'warning' ? 'text-amber-500' : 'text-sky-500'
            }`} />
        </div>
        <div className="ml-3 w-full flex-1 pt-0.5">
          <p className="text-sm font-bold">{alert.type.charAt(0).toUpperCase() + alert.type.slice(1)}</p>
          <p className="mt-1 text-sm opacity-90">{alert.message}</p>
        </div>
        <div className="ml-4 flex flex-shrink-0">
          <button
            type="button"
            className="inline-flex rounded-md bg-transparent text-slate-400 hover:text-slate-500 focus:outline-none"
            onClick={onClose}
          >
            <span className="sr-only">Close</span>
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
    </Transition>
  );
};

export default Alert;