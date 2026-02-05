<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\Item;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    public function index()
    {
        $transactions = Transaction::with('transactionItems.item')
            ->orderBy('transaction_date', 'desc')
            ->get();
        
        return response()->json([
            'success' => true,
            'data' => $transactions
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'items' => 'required|array|min:1',
            'items.*.item_id' => 'required|exists:items,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.price' => 'required|numeric|min:0'
        ]);

        DB::beginTransaction();
        try {
            $totalAmount = 0;

            // Calculate total amount
            foreach ($request->items as $itemData) {
                $subtotal = $itemData['price'] * $itemData['quantity'];
                $totalAmount += $subtotal;
            }

            // Create transaction
            $transaction = Transaction::create([
                'total_amount' => $totalAmount,
                'transaction_date' => now()
            ]);

            // Create transaction items and update stock
            foreach ($request->items as $itemData) {
                $item = Item::findOrFail($itemData['item_id']);
                
                // Check stock availability
                if ($item->stock < $itemData['quantity']) {
                    throw new \Exception("Insufficient stock for item: {$item->name}");
                }

                $subtotal = $itemData['price'] * $itemData['quantity'];

                // Create transaction item
                TransactionItem::create([
                    'transaction_id' => $transaction->id,
                    'item_id' => $item->id,
                    'quantity' => $itemData['quantity'],
                    'price' => $itemData['price'],
                    'subtotal' => $subtotal
                ]);

                // Update item stock
                $item->decrement('stock', $itemData['quantity']);
            }

            DB::commit();

            $transaction->load('transactionItems.item');

            return response()->json([
                'success' => true,
                'message' => 'Transaction processed successfully',
                'data' => $transaction
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    public function show($id)
    {
        $transaction = Transaction::with('transactionItems.item')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $transaction
        ]);
    }

    public function receipt($id)
    {
        $transaction = Transaction::with(['transactionItems.item.category', 'transactionItems.item.level'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => [
                'transaction_code' => $transaction->transaction_code,
                'transaction_date' => $transaction->transaction_date,
                'items' => $transaction->transactionItems->map(function($item) {
                    return [
                        'name' => $item->item->name,
                        'quantity' => $item->quantity,
                        'price' => $item->price,
                        'subtotal' => $item->subtotal
                    ];
                }),
                'total_amount' => $transaction->total_amount
            ]
        ]);
    }
}
