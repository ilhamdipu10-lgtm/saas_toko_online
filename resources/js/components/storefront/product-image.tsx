import { Package } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export function ProductImage({
    src,
    alt,
    className,
    fallbackClassName,
}: {
    src?: string | null;
    alt: string;
    className?: string;
    fallbackClassName?: string;
}) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <div
                className={cn(
                    'flex items-center justify-center bg-slate-100 text-slate-400',
                    className,
                    fallbackClassName,
                )}
                aria-label={alt}
                role="img"
            >
                <Package className="size-10" strokeWidth={1.5} />
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            loading="lazy"
            onError={() => setFailed(true)}
            className={className}
        />
    );
}
