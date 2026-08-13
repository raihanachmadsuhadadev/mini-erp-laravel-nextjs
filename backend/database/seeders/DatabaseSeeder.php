<?php

namespace Database\Seeders;

use App\Models\Item;
use App\Models\Supplier;
use App\Models\User;
use App\Services\PurchaseOrderService;
use App\Services\StockAdjustmentService;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        fake()->seed(20260814);
        User::factory()->create(['name' => 'OpsDesk Admin', 'email' => 'admin@example.com', 'password' => 'password']);
        $suppliers = Supplier::factory(10)->create();
        $items = Item::factory(28)->make(['current_stock' => 0]);
        $stockService = app(StockAdjustmentService::class);
        foreach ($items as $index => $item) {
            $item->save();
            $initial = ($index % 6) * 7;
            if ($initial) {
                $stockService->adjust($item, 'adjustment_in', $initial, 'Initial stock');
            }
        }
        $poService = app(PurchaseOrderService::class);
        for ($i = 0; $i < 12; $i++) {
            $selected = Item::query()->inRandomOrder()->limit(2)->get();
            $po = $poService->create(['supplier_id' => $suppliers[$i % 10]->id, 'order_date' => now()->subDays(12 - $i)->toDateString(), 'notes' => 'Demo procurement order', 'items' => $selected->map(fn ($item) => ['item_id' => $item->id, 'quantity' => ($i % 4) + 2, 'unit_price' => (float) $item->purchase_price])->all()]);
            if ($i % 4 === 1) {
                $poService->order($po);
            }
            if ($i % 4 === 2) {
                $poService->order($po);
                $poService->receive($po);
            }
            if ($i % 4 === 3) {
                $poService->cancel($po);
            }
        }
        $first = Item::first();
        $stockService->adjust($first, 'adjustment_in', 8, 'Physical count correction');
        $stockService->adjust($first, 'adjustment_out', 2, 'Damaged items');
    }
}
