import { createContext, useContext, useState } from 'react';
import { Toast, ToastTitle, ToastDescription } from '@/components/ui/toast';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';

const ToastContext = createContext();

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within ToastProvider');
    }
    return context;
};

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const showToast = ({ title, description, variant = 'default', duration = 3000 }) => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, title, description, variant }]);

        setTimeout(() => {
            setToasts((prev) => prev.filter((toast) => toast.id !== id));
        }, duration);
    };

    const removeToast = (id) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    };

    const toast = {
        success: (title, description) => showToast({ title, description, variant: 'success' }),
        error: (title, description) => showToast({ title, description, variant: 'error' }),
        warning: (title, description) => showToast({ title, description, variant: 'warning' }),
        info: (title, description) => showToast({ title, description, variant: 'default' }),
    };

    const getIcon = (variant) => {
        switch (variant) {
            case 'success':
                return <CheckCircle className="h-5 w-5" />;
            case 'error':
                return <XCircle className="h-5 w-5" />;
            case 'warning':
                return <AlertCircle className="h-5 w-5" />;
            default:
                return <AlertCircle className="h-5 w-5" />;
        }
    };

    return (
        <ToastContext.Provider value={toast}>
            {children}
            <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-md">
                {toasts.map((t) => (
                    <Toast key={t.id} variant={t.variant} className="animate-in slide-in-from-top-5">
                        <div className="flex items-start gap-3 flex-1">
                            {getIcon(t.variant)}
                            <div className="flex-1">
                                <ToastTitle>{t.title}</ToastTitle>
                                {t.description && <ToastDescription>{t.description}</ToastDescription>}
                            </div>
                        </div>
                        <button
                            onClick={() => removeToast(t.id)}
                            className="absolute top-2 right-2 rounded-md p-1 hover:bg-white/10 transition-colors"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </Toast>
                ))}
            </div>
        </ToastContext.Provider>
    );
};
