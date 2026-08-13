<?php

namespace Tests\Feature;

use App\Models\Item;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class StockAdjustmentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Sanctum::actingAs(User::factory()->create());
    }

    public function test_adjustment_in_records_before_and_after(): void
    {
        $i = Item::factory()->create(['current_stock' => 10]);
        $this->postJson("/api/v1/items/$i->id/adjust-stock", ['type' => 'adjustment_in', 'quantity' => 5, 'reason' => 'Count'])->assertOk()->assertJsonPath('data.stock_after', 15);
        $this->assertSame(15, $i->fresh()->current_stock);
    }

    public function test_adjustment_out_records_movement(): void
    {
        $i = Item::factory()->create(['current_stock' => 10]);
        $this->postJson("/api/v1/items/$i->id/adjust-stock", ['type' => 'adjustment_out', 'quantity' => 4, 'reason' => 'Damage'])->assertOk()->assertJsonPath('data.stock_before', 10)->assertJsonPath('data.stock_after', 6);
    }

    public function test_cannot_adjust_out_beyond_stock(): void
    {
        $i = Item::factory()->create(['current_stock' => 2]);
        $this->postJson("/api/v1/items/$i->id/adjust-stock", ['type' => 'adjustment_out', 'quantity' => 3, 'reason' => 'Damage'])->assertUnprocessable();
        $this->assertSame(2, $i->fresh()->current_stock);
    }

    public function test_adjustment_validates_type_quantity_and_reason(): void
    {
        $i = Item::factory()->create();
        $this->postJson("/api/v1/items/$i->id/adjust-stock", ['type' => 'other', 'quantity' => 0])->assertUnprocessable();
    }
}
