<?php

namespace Tests\Feature;

use App\Models\Item;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class StockMovementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Sanctum::actingAs(User::factory()->create());
    }

    public function test_list_is_paginated_newest_and_filterable(): void
    {
        $item = Item::factory()->create();
        StockMovement::factory(12)->create(['item_id' => $item, 'type' => 'adjustment_in']);
        StockMovement::factory()->create(['type' => 'adjustment_out']);
        $this->getJson("/api/v1/stock-movements?item_id=$item->id&type=adjustment_in")->assertOk()->assertJsonCount(10, 'data')->assertJsonPath('meta.total', 12);
    }

    public function test_no_mutation_routes_exist(): void
    {
        $movement = StockMovement::factory()->create();
        $this->patchJson("/api/v1/stock-movements/$movement->id", [])->assertNotFound();
        $this->deleteJson("/api/v1/stock-movements/$movement->id")->assertNotFound();
    }
}
