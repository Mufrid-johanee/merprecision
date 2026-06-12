<?php

namespace App\Listeners;

use Illuminate\Support\Facades\Log;

class LogDomainEvent
{
    public function handle(object $event): void
    {
        Log::info('domain_event', [
            'event' => class_basename($event),
            'payload' => method_exists($event, 'toArray') ? $event->toArray() : [],
        ]);
    }
}
