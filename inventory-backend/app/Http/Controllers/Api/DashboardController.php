<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\Item;
use Illuminate\Http\Request;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function chart(Request $request)
    {
        $period = $request->input('period', 'daily');
        
        switch ($period) {
            case 'daily':
                return $this->getDailyChart();
            case 'monthly':
                return $this->getMonthlyChart();
            case 'yearly':
                return $this->getYearlyChart();
            default:
                return $this->getDailyChart();
        }
    }

    private function getDailyChart()
    {
        // Last 7 days
        $data = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::now()->subDays($i)->format('Y-m-d');
            $revenue = Transaction::whereDate('transaction_date', $date)
                ->sum('total_amount');
            
            $data[] = [
                'date' => $date,
                'label' => Carbon::parse($date)->format('M d'),
                'revenue' => (float) $revenue
            ];
        }

        return response()->json([
            'success' => true,
            'data' => $data
        ]);
    }

    private function getMonthlyChart()
    {
        // Last 6 months
        $data = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $month = $date->format('m');
            $year = $date->format('Y');
            
            $revenue = Transaction::whereMonth('transaction_date', $month)
                ->whereYear('transaction_date', $year)
                ->sum('total_amount');
            
            $data[] = [
                'month' => $month,
                'year' => $year,
                'label' => $date->format('M Y'),
                'revenue' => (float) $revenue
            ];
        }

        return response()->json([
            'success' => true,
            'data' => $data
        ]);
    }

    private function getYearlyChart()
    {
        // Last 5 years
        $data = [];
        for ($i = 4; $i >= 0; $i--) {
            $year = Carbon::now()->subYears($i)->format('Y');
            
            $revenue = Transaction::whereYear('transaction_date', $year)
                ->sum('total_amount');
            
            $data[] = [
                'year' => $year,
                'label' => $year,
                'revenue' => (float) $revenue
            ];
        }

        return response()->json([
            'success' => true,
            'data' => $data
        ]);
    }

    public function stats()
{
    try {
        $totalItems = Item::count();

        // MODIFIKASI: Hanya menjumlahkan transaksi di bulan dan tahun sekarang
        $currentMonthRevenue = Transaction::whereMonth('transaction_date', now()->month)
            ->whereYear('transaction_date', now()->year)
            ->sum('total_amount');

        $totalTransactions = Transaction::count();
        
        // Items dengan stok menipis (di bawah 10)
        $lowStockItems = Item::where('stock', '<', 10)->count();

        return response()->json([
            'success' => true,
            'data' => [
                'total_items' => $totalItems,
                'total_revenue' => (float) $currentMonthRevenue, // Ini akan reset otomatis setiap ganti bulan
                'total_transactions' => $totalTransactions,
                'low_stock_items' => $lowStockItems,
            ]
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => $e->getMessage()
        ], 500);
    }
}
}
