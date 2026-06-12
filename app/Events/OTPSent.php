<?php

namespace App\Events;

use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class OTPSent
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public string $phone,
        public string $code
    ) {}

    public function toArray(): array
    {
        return ['phone' => substr($this->phone, 0, 3) . 'XXXXX' . substr($this->phone, -2)];
    }
}
