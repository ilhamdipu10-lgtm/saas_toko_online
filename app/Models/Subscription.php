<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $tenant_id
 * @property string $plan
 * @property string $status
 * @property int $price
 * @property string $currency
 * @property Carbon|null $trial_ends_at
 * @property Carbon|null $ends_at
 * @property Carbon|null $grace_ends_at
 * @property Carbon|null $cancelled_at
 * @property Carbon|null $reminder_h3_sent_at
 * @property Carbon|null $reminder_h0_sent_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Subscription extends Model
{
    public const STATUS_TRIALING = 'trialing';

    public const STATUS_ACTIVE = 'active';

    public const STATUS_PAST_DUE = 'past_due';

    public const STATUS_SUSPENDED = 'suspended';

    public const STATUS_CANCELLED = 'cancelled';

    /** @var array<int, string> */
    public const STATUSES = [
        self::STATUS_TRIALING,
        self::STATUS_ACTIVE,
        self::STATUS_PAST_DUE,
        self::STATUS_SUSPENDED,
        self::STATUS_CANCELLED,
    ];

    protected $connection = 'central';

    /** @var array<int, string> */
    protected $fillable = [
        'tenant_id',
        'plan',
        'status',
        'price',
        'currency',
        'trial_ends_at',
        'ends_at',
        'grace_ends_at',
        'cancelled_at',
        'reminder_h3_sent_at',
        'reminder_h0_sent_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'trial_ends_at' => 'datetime',
            'ends_at' => 'datetime',
            'grace_ends_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'reminder_h3_sent_at' => 'datetime',
            'reminder_h0_sent_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Tenant, $this>
     */
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class, 'tenant_id');
    }

    /**
     * @return HasMany<Payment, $this>
     */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    /**
     * Whether the public storefront may be served right now.
     */
    public function isStorefrontAccessible(): bool
    {
        return match ($this->status) {
            self::STATUS_TRIALING, self::STATUS_ACTIVE => true,
            self::STATUS_PAST_DUE => $this->grace_ends_at === null || $this->grace_ends_at->isFuture(),
            self::STATUS_CANCELLED => $this->ends_at !== null && $this->ends_at->isFuture(),
            default => false,
        };
    }

    public function statusLabel(): string
    {
        return match ($this->status) {
            self::STATUS_TRIALING => 'Masa Trial',
            self::STATUS_ACTIVE => 'Aktif',
            self::STATUS_PAST_DUE => 'Menunggak',
            self::STATUS_SUSPENDED => 'Ditangguhkan',
            self::STATUS_CANCELLED => 'Dibatalkan',
            default => ucfirst($this->status),
        };
    }

    /**
     * @return array<string, mixed>
     */
    public function toSummary(): array
    {
        $endsAt = $this->ends_at;
        $daysLeft = $endsAt !== null && $endsAt->isFuture()
            ? (int) ceil(($endsAt->getTimestamp() - now()->getTimestamp()) / 86400)
            : 0;

        return [
            'status' => $this->status,
            'status_label' => $this->statusLabel(),
            'plan' => $this->plan,
            'price' => $this->price,
            'currency' => $this->currency,
            'trial_ends_at' => $this->trial_ends_at?->toIso8601String(),
            'ends_at' => $endsAt?->toIso8601String(),
            'ends_at_label' => $endsAt?->format('d M Y H:i'),
            'grace_ends_at' => $this->grace_ends_at?->toIso8601String(),
            'grace_ends_at_label' => $this->grace_ends_at?->format('d M Y H:i'),
            'days_left' => $daysLeft,
            'is_accessible' => $this->isStorefrontAccessible(),
        ];
    }
}
