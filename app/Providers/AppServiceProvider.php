<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use App\Repositories\Eloquent\AppointmentRepository;
use App\Repositories\Eloquent\DoctorRepository;
use App\Repositories\Eloquent\PatientRepository;
use App\Repositories\Interfaces\IAppointmentRepository;
use App\Repositories\Interfaces\IDoctorRepository;
use App\Repositories\Interfaces\IPatientRepository;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(IDoctorRepository::class, DoctorRepository::class);
        $this->app->bind(IPatientRepository::class, PatientRepository::class);
        $this->app->bind(IAppointmentRepository::class, AppointmentRepository::class);
    }

    public function boot(): void
    {
        RateLimiter::for('api', function (Request $request) {
            return Limit::perMinute(120)->by($request->user()?->id ?: $request->ip());
        });

        RateLimiter::for('auth', function (Request $request) {
            return Limit::perMinute(10)->by($request->ip());
        });

        RateLimiter::for('medicines', function (Request $request) {
            return Limit::perMinute(60)->by($request->ip());
        });
    }
}
