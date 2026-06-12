<?php

namespace App\Http\Controllers\API\V1\Admin;

use App\Http\Controllers\Controller;
use App\Helpers\ApiResponse;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Patient;
use App\Models\PaymentTransaction;
use App\Models\User;
use App\Services\MedicineService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AdminDashboardController extends Controller
{
    public function __construct(
        protected MedicineService $medicineService
    ) {}

    public function stats(): JsonResponse
    {
        $medicineStats = $this->medicineService->catalogStats();

        $monthStart = now()->startOfMonth();

        $monthlyRevenue = (float) PaymentTransaction::query()
            ->where('status', 'success')
            ->where('created_at', '>=', $monthStart)
            ->sum('amount');

        return ApiResponse::success([
            'total_doctors' => Doctor::count(),
            'pending_doctors' => Doctor::where('status', 'pending')->count(),
            'total_patients' => Patient::count(),
            'total_users' => User::whereIn('role', ['patient', 'doctor'])->count(),
            'today_appointments' => Appointment::whereDate('date', today())->count(),
            'pending_orders' => DB::table('pharmacy_orders')->where('status', 'pending')->count(),
            'medicine_generics' => $medicineStats['generics'],
            'medicine_brands' => $medicineStats['brands'],
            'monthly_revenue_bdt' => round($monthlyRevenue, 2),
        ], 'Admin dashboard statistics.');
    }

    public function reports(): JsonResponse
    {
        $from = request('from', now()->subDays(30)->toDateString());
        $to = request('to', now()->toDateString());

        $appointments = Appointment::query()
            ->whereBetween('date', [$from, $to])
            ->selectRaw('DATE(`date`) as day, COUNT(*) as count')
            ->groupBy('day')
            ->orderBy('day')
            ->get();

        $registrations = User::query()
            ->whereBetween('created_at', [$from . ' 00:00:00', $to . ' 23:59:59'])
            ->selectRaw('DATE(created_at) as day, role, COUNT(*) as count')
            ->groupBy('day', 'role')
            ->orderBy('day')
            ->get();

        $revenue = PaymentTransaction::query()
            ->where('status', 'success')
            ->whereBetween('created_at', [$from . ' 00:00:00', $to . ' 23:59:59'])
            ->selectRaw('DATE(created_at) as day, SUM(amount) as total')
            ->groupBy('day')
            ->orderBy('day')
            ->get();

        return ApiResponse::success([
            'from' => $from,
            'to' => $to,
            'appointments' => $appointments,
            'registrations' => $registrations,
            'revenue' => $revenue,
            'totals' => [
                'consultations' => Appointment::whereBetween('date', [$from, $to])->count(),
                'new_patients' => Patient::whereBetween('created_at', [$from . ' 00:00:00', $to . ' 23:59:59'])->count(),
                'revenue_bdt' => (float) PaymentTransaction::where('status', 'success')
                    ->whereBetween('created_at', [$from . ' 00:00:00', $to . ' 23:59:59'])
                    ->sum('amount'),
            ],
        ], 'Admin reports.');
    }
}
