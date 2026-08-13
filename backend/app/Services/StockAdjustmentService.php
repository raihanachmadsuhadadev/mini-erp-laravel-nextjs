<?php

namespace App\Services;

use App\Models\Item;
use App\Models\StockMovement;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StockAdjustmentService
{
    public function adjust(Item $item, string $type, int $quantity, string $reason): StockMovement
    {
        return DB::transaction(function () use ($item, $type, $quantity, $reason) {
            $locked = Item::query()->lockForUpdate()->findOrFail($item->id);
            $before = $locked->current_stock;
            if ($type === 'adjustment_out' && $quantity > $before) {
                throw ValidationException::withMessages(['quantity' => 'Quantity exceeds current stock.']);
            }
            $after = $type === 'adjustment_in' ? $before + $quantity : $before - $quantity;
            $locked->update(['current_stock' => $after]);

            return $locked->stockMovements()->create(['type' => $type, 'quantity' => $quantity, 'stock_before' => $before, 'stock_after' => $after, 'notes' => $reason]);
        });
    }
}
