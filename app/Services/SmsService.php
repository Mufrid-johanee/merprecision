<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SmsService
{
    public function sendOtp(string $phone, string $code): bool
    {
        $provider = config('services.sms.provider', 'log');

        return match ($provider) {
            'twilio' => $this->sendViaTwilio($phone, $code),
            'ssl_wireless', 'bulksmsbd' => $this->sendViaHttpGateway($phone, $code),
            default => $this->logOnly($phone, $code),
        };
    }

    protected function logOnly(string $phone, string $code): bool
    {
        if (config('app.debug')) {
            Log::info('otp_sms_dev', ['phone' => $this->maskPhone($phone), 'code' => $code]);
        }
        return true;
    }

    protected function sendViaTwilio(string $phone, string $code): bool
    {
        $sid = config('services.sms.twilio_sid');
        $token = config('services.sms.twilio_token');
        $from = config('services.sms.twilio_from');

        if (!$sid || !$token || !$from) {
            throw new \RuntimeException('Twilio SMS credentials not configured.');
        }

        $response = Http::withBasicAuth($sid, $token)
            ->asForm()
            ->post("https://api.twilio.com/2010-04-01/Accounts/{$sid}/Messages.json", [
                'From' => $from,
                'To' => $this->formatE164($phone),
                'Body' => "MedPrecision OTP: {$code}. Valid 2 minutes.",
            ]);

        return $response->successful();
    }

    protected function sendViaHttpGateway(string $phone, string $code): bool
    {
        $url = config('services.sms.gateway_url');
        $apiKey = config('services.sms.api_key');

        if (!$url || !$apiKey) {
            throw new \RuntimeException('SMS gateway URL/API key not configured.');
        }

        $response = Http::withHeaders(['Authorization' => "Bearer {$apiKey}"])
            ->post($url, [
                'phone' => $phone,
                'message' => "MedPrecision OTP: {$code}",
            ]);

        return $response->successful();
    }

    protected function formatE164(string $phone): string
    {
        $digits = preg_replace('/\D/', '', $phone);
        if (str_starts_with($digits, '0')) {
            $digits = '880' . substr($digits, 1);
        }
        return '+' . $digits;
    }

    protected function maskPhone(string $phone): string
    {
        return strlen($phone) > 4
            ? substr($phone, 0, 3) . 'XXXXX' . substr($phone, -2)
            : '***';
    }
}
