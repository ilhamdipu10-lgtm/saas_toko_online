import { router } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import type { FlashToast } from '@/types/ui';

type SessionFlash = {
    success?: string | null;
    error?: string | null;
};

export function useFlashToast(): void {
    const shownFlash = useRef<string | null>(null);

    useEffect(() => {
        const offFlash = router.on('flash', (event) => {
            const flash = (event as CustomEvent).detail?.flash;
            const data = flash?.toast as FlashToast | undefined;

            if (!data) {
                return;
            }

            toast[data.type](data.message);
        });

        // Session flash messages shared as the `flash` prop (success/error).
        // The Toaster lives outside the Inertia tree, so read them from the
        // router success event instead of usePage().
        const offSuccess = router.on('success', (event) => {
            const page = (event as CustomEvent).detail?.page;
            const flash = page?.props?.flash as SessionFlash | undefined;
            const message = flash?.error ?? flash?.success;

            if (!message || shownFlash.current === message) {
                return;
            }

            shownFlash.current = message;

            if (flash?.error) {
                toast.error(flash.error);
            } else if (flash?.success) {
                toast.success(flash.success);
            }
        });

        return () => {
            offFlash();
            offSuccess();
        };
    }, []);
}
