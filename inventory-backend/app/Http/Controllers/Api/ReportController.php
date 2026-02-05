<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Carbon\Carbon;

class ReportController extends Controller
{
    public function daily(Request $request)
    {
        $date = $request->input('date', date('Y-m-d'));
        
        $transactions = Transaction::with('transactionItems.item')
            ->whereDate('transaction_date', $date)
            ->get();

        $totalRevenue = $transactions->sum('total_amount');
        $totalTransactions = $transactions->count();

        return response()->json([
            'success' => true,
            'data' => [
                'date' => $date,
                'transactions' => $transactions,
                'total_revenue' => $totalRevenue,
                'total_transactions' => $totalTransactions
            ]
        ]);
    }

    public function monthly(Request $request)
    {
        $month = $request->input('month', date('m'));
        $year = $request->input('year', date('Y'));
        
        $transactions = Transaction::with('transactionItems.item')
            ->whereMonth('transaction_date', $month)
            ->whereYear('transaction_date', $year)
            ->get();

        $totalRevenue = $transactions->sum('total_amount');
        $totalTransactions = $transactions->count();

        // Group by day
        $dailyData = $transactions->groupBy(function($transaction) {
            return Carbon::parse($transaction->transaction_date)->format('Y-m-d');
        })->map(function($dayTransactions) {
            return [
                'revenue' => $dayTransactions->sum('total_amount'),
                'transactions' => $dayTransactions->count()
            ];
        });

        return response()->json([
            'success' => true,
            'data' => [
                'month' => $month,
                'year' => $year,
                'transactions' => $transactions,
                'total_revenue' => $totalRevenue,
                'total_transactions' => $totalTransactions,
                'daily_breakdown' => $dailyData
            ]
        ]);
    }

    public function yearly(Request $request)
    {
        $year = $request->input('year', date('Y'));
        
        $transactions = Transaction::with('transactionItems.item')
            ->whereYear('transaction_date', $year)
            ->get();

        $totalRevenue = $transactions->sum('total_amount');
        $totalTransactions = $transactions->count();

        // Group by month
        $monthlyData = $transactions->groupBy(function($transaction) {
            return Carbon::parse($transaction->transaction_date)->format('m');
        })->map(function($monthTransactions, $month) {
            return [
                'month' => $month,
                'revenue' => $monthTransactions->sum('total_amount'),
                'transactions' => $monthTransactions->count()
            ];
        })->values();

        return response()->json([
            'success' => true,
            'data' => [
                'year' => $year,
                'transactions' => $transactions,
                'total_revenue' => $totalRevenue,
                'total_transactions' => $totalTransactions,
                'monthly_breakdown' => $monthlyData
            ]
        ]);
    }

    public function range(Request $request)
    {
        $request->validate([
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date'
        ]);

        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');
        
        $transactions = Transaction::with('transactionItems.item')
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->get();

        $totalRevenue = $transactions->sum('total_amount');
        $totalTransactions = $transactions->count();

        return response()->json([
            'success' => true,
            'data' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
                'transactions' => $transactions,
                'total_revenue' => $totalRevenue,
                'total_transactions' => $totalTransactions
            ]
        ]);
    }
}
