<?php

namespace Database\Factories;

use App\Models\Item;
use App\Models\StockMovement;
use Illuminate\Database\Eloquent\Factories\Factory;

class StockMovementFactory extends Factory
{
    protected $model = StockMovement::class;

    public function definition(): array
    {
        return ['item_id' => Item::factory(), 'type' => 'adjustment_in', 'quantity' => 5, 'stock_before' => 0, 'stock_after' => 5, 'notes' => 'Inventory adjustment'];
    }
}
