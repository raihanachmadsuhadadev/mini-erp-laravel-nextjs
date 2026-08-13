<?php

namespace Database\Factories;

use App\Models\Item;
use Illuminate\Database\Eloquent\Factories\Factory;

class ItemFactory extends Factory
{
    protected $model = Item::class;

    public function definition(): array
    {
        return ['sku' => 'ITM-'.$this->faker->unique()->numerify('####'), 'name' => $this->faker->words(3, true), 'category' => $this->faker->randomElement(['Office', 'Safety', 'Electrical', 'Hardware']), 'unit' => $this->faker->randomElement(['pcs', 'box', 'roll']), 'purchase_price' => $this->faker->numberBetween(10000, 900000), 'current_stock' => $this->faker->numberBetween(0, 50), 'minimum_stock' => 10, 'status' => 'active'];
    }
}
