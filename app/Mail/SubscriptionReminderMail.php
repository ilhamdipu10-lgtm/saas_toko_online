<?php

namespace App\Mail;

use App\Models\Subscription;
use App\Models\Tenant;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SubscriptionReminderMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Tenant $tenant,
        public Subscription $subscription,
        public string $type,
    ) {}

    public function envelope(): Envelope
    {
        $subject = $this->type === 'h0'
            ? 'Langganan '.$this->tenant->name.' berakhir hari ini'
            : 'Langganan '.$this->tenant->name.' akan segera berakhir';

        return new Envelope(subject: $subject);
    }

    public function content(): Content
    {
        $owner = $this->tenant->owner;

        return new Content(
            view: 'emails.subscription-reminder',
            with: [
                'storeName' => $this->tenant->name,
                'ownerName' => $owner?->name ?? 'Pemilik Toko',
                'type' => $this->type,
                'endsAtLabel' => $this->subscription->ends_at?->format('d M Y H:i') ?? '-',
                'priceLabel' => 'Rp'.number_format((int) $this->subscription->price, 0, ',', '.'),
                'billingUrl' => route('stores.billing.show', ['tenant' => $this->tenant->id]),
            ],
        );
    }
}
