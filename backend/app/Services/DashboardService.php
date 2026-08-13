<?php

namespace App\Services;

use App\Models\Item;
use App\Models\PurchaseOrder;
use App\Models\StockMovement;
use App\Models\Supplier;

class DashboardService
{
    public function data(): array
    {
        return ['summary' => ['total_items' => Item::count(), 'low_stock_items' => Item::whereColumn('current_stock', '<=', 'minimum_stock')->count(), 'active_suppliers' => Supplier::where('status', 'active')->count(), 'open_purchase_orders' => PurchaseOrder::whereIn('status', ['draft', 'ordered'])->count()], 'low_stock_items' => Item::whereColumn('current_stock', '<=', 'minimum_stock')->latest()->limit(5)->get(), 'recent_purchase_orders' => PurchaseOrder::with('supplier')->latest()->limit(5)->get(), 'recent_stock_movements' => StockMovement::with('item')->latest()->limit(5)->get()];
    }
}
