<?php

namespace App\Support;

class PhoneHelper
{
    /**
     * Normalize local phone + dial code to 11-digit Bangladesh format (01XXXXXXXXX).
     */
    public static function normalize(string $localNumber, string $dialCode = '+880'): string
    {
        $digits = preg_replace('/\D/', '', $localNumber);
        $code = preg_replace('/\D/', '', $dialCode);

        if ($code === '880' && strlen($digits) === 10 && str_starts_with($digits, '1')) {
            return '0' . $digits;
        }

        if (strlen($digits) === 11 && str_starts_with($digits, '01')) {
            return $digits;
        }

        if (strlen($digits) === 13 && str_starts_with($digits, '880')) {
            return '0' . substr($digits, 3);
        }

        return $digits;
    }

    public static function isValidBangladesh(string $phone): bool
    {
        return (bool) preg_match('/^01[3-9]\d{8}$/', $phone);
    }
}
