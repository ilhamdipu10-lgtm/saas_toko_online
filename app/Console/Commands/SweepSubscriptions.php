<?php

namespace App\Console\Commands;

use App\Mail\SubscriptionReminderMail;
use App\Models\Subscription;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use Throwable;

class SweepSubscriptions extends Command
{
    protected $signature = 'subscriptions:sweep';

    protected $description = 'Kirim pengingat langganan lalu ubah status trial/aktif/menunggak/ditangguhkan';

    public function handle(): int
    {
        $now = now();
        $reminderDays = (int) config('billing.reminder_days', 3);
        $graceDays = (int) config('billing.grace_days', 3);
        $remindersSent = 0;

        Subscription::query()
            ->whereIn('status', [Subscription::STATUS_TRIALING, Subscription::STATUS_ACTIVE])
            ->whereNotNull('ends_at')
            ->where('ends_at', '<=', $now->copy()->addDays($reminderDays))
            ->with('tenant.owner')
            ->orderBy('ends_at')
            ->chunkById(100, function ($subscriptions) use ($now, &$remindersSent): void {
                foreach ($subscriptions as $subscription) {
                    /** @var Subscription $subscription */
                    $endsAt = $subscription->ends_at;

                    if ($endsAt === null) {
                        continue;
                    }

                    if ($endsAt->lte($now->copy()->endOfDay())) {
                        if ($subscription->reminder_h0_sent_at === null
                            && $this->sendReminder($subscription, 'h0')) {
                            $subscription->forceFill(['reminder_h0_sent_at' => now()])->save();
                            $remindersSent++;
                        }

                        continue;
                    }

                    if ($subscription->reminder_h3_sent_at === null
                        && $this->sendReminder($subscription, 'h3')) {
                        $subscription->forceFill(['reminder_h3_sent_at' => now()])->save();
                        $remindersSent++;
                    }
                }
            });

        $pastDue = Subscription::query()
            ->whereIn('status', [Subscription::STATUS_TRIALING, Subscription::STATUS_ACTIVE])
            ->whereNotNull('ends_at')
            ->where('ends_at', '<=', $now)
            ->update([
                'status' => Subscription::STATUS_PAST_DUE,
                'grace_ends_at' => $now->copy()->addDays($graceDays),
                'updated_at' => $now,
            ]);

        $suspended = Subscription::query()
            ->where('status', Subscription::STATUS_PAST_DUE)
            ->whereNotNull('grace_ends_at')
            ->where('grace_ends_at', '<=', $now)
            ->update([
                'status' => Subscription::STATUS_SUSPENDED,
                'updated_at' => $now,
            ]);

        $this->info("Pengingat terkirim: {$remindersSent}. Menjadi menunggak: {$pastDue}. Ditangguhkan: {$suspended}.");

        return self::SUCCESS;
    }

    private function sendReminder(Subscription $subscription, string $type): bool
    {
        $owner = $subscription->tenant?->owner;

        if ($owner === null || blank($owner->email)) {
            return false;
        }

        try {
            Mail::to($owner->email)->send(new SubscriptionReminderMail($subscription->tenant, $subscription, $type));
        } catch (Throwable $e) {
            report($e);

            return false;
        }

        return true;
    }
}
