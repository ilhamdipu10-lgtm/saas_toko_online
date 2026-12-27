import { useEffect, useRef } from 'react';
import InputError from '@/components/input-error';

declare global {
    interface Window {
        grecaptcha?: {
            render: (
                container: HTMLElement,
                parameters: { sitekey: string; callback: (token: string) => void; 'expired-callback': () => void },
            ) => number;
            reset: (widgetId?: number) => void;
        };
        __recaptchaOnLoad?: () => void;
    }
}

type Props = {
    siteKey: string;
    error?: string;
    onToken: (token: string) => void;
};

export default function RecaptchaField({ siteKey, error, onToken }: Props) {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetId = useRef<number | null>(null);
    const onTokenRef = useRef(onToken);

    useEffect(() => {
        onTokenRef.current = onToken;
    }, [onToken]);

    useEffect(() => {
        // Jika siteKey kosong (belum dikonfigurasi / non-aktif), jangan load script Google
        if (!siteKey) {
            // Pastikan container dikosongkan kalau widget sebelumnya tertancap
            if (containerRef.current) {
                containerRef.current.innerHTML = '';
                widgetId.current = null;
            }
            return;
        }

        const renderWidget = () => {
            if (!containerRef.current || !window.grecaptcha || widgetId.current !== null) {
                return;
            }

            containerRef.current.innerHTML = '';
            widgetId.current = window.grecaptcha.render(containerRef.current, {
                sitekey: siteKey,
                callback: (token: string) => onTokenRef.current(token),
                'expired-callback': () => onTokenRef.current(''),
            });
        };

        if (window.grecaptcha) {
            renderWidget();
            return;
        }

        const existing = document.querySelector<HTMLScriptElement>('script[data-recaptcha="true"]');
        const previousOnLoad = window.__recaptchaOnLoad;
        window.__recaptchaOnLoad = () => {
            previousOnLoad?.();
            renderWidget();
        };

        if (!existing) {
            const script = document.createElement('script');
            script.src = 'https://www.google.com/recaptcha/api.js?onload=__recaptchaOnLoad&render=explicit';
            script.async = true;
            script.defer = true;
            script.dataset.recaptcha = 'true';
            document.head.appendChild(script);
        } else {
            existing.addEventListener('load', renderWidget);
        }

        return () => {
            if (existing) {
                existing.removeEventListener('load', renderWidget);
            }
        };
    }, [siteKey]);

    return (
        <div className="grid gap-2">
            <div ref={containerRef} className="min-h-[78px]" />
            <InputError message={error} />
        </div>
    );
}

export function resetRecaptcha(): void {
    if (window.grecaptcha) {
        window.grecaptcha.reset();
    }
}
