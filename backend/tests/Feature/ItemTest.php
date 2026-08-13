<?php

namespace Tests\Feature;

use App\Models\Item;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ItemTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Sanctum::actingAs(User::factory()->create());
    }

    private function payload(array $overrides = []): array
    {
        return [...['sku' => 'SKU-001', 'name' => 'Safety Gloves', 'category' => 'Safety', 'unit' => 'pair', 'purchase_price' => 45000, 'current_stock' => 5, 'minimum_stock' => 3, 'status' => 'active'], ...$overrides];
    }

    public function test_create_item_records_initial_stock(): void
    {
        $this->postJson('/api/v1/items', $this->payload())->assertCreated()->assertJsonPath('data.current_stock', 5);
        $this->assertDatabaseHas('stock_movements', ['type' => 'adjustment_in', 'quantity' => 5, 'notes' => 'Initial stock']);
    }

    public function test_item_validation_and_unique_sku(): void
    {
        Item::factory()->create(['sku' => 'SKU-001']);
        $this->postJson('/api/v1/items', $this->payload())->assertUnprocessable();
        $this->postJson('/api/v1/items', [])->assertUnprocessable();
    }

    public function test_list_search_status_and_pagination(): void
    {
        Item::factory(12)->create();
        Item::factory()->create(['sku' => 'MATCH-1', 'name' => 'Needle', 'status' => 'inactive']);
        $this->getJson('/api/v1/items?search=MATCH&status=inactive')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/items')->assertJsonCount(10, 'data');
    }

    public function test_update_item_but_not_direct_stock(): void
    {
        $item = Item::factory()->create(['current_stock' => 9]);
        $this->patchJson("/api/v1/items/$item->id", ['name' => 'Updated'])->assertOk()->assertJsonPath('data.name', 'Updated');
        $this->patchJson("/api/v1/items/$item->id", ['current_stock' => 99])->assertUnprocessable();
        $this->assertSame(9, $item->fresh()->current_stock);
    }

    public function test_low_stock_flag_is_computed(): void
    {
        $item = Item::factory()->create(['current_stock' => 3, 'minimum_stock' => 3]);
        $this->getJson("/api/v1/items/$item->id")->assertJsonPath('data.is_low_stock', true);
    }

    public function test_delete_unused_item_and_protect_referenced_item(): void
    {
        $unused = Item::factory()->create();
        $this->deleteJson("/api/v1/items/$unused->id")->assertNoContent();
        $used = Item::factory()->create();
        $po = PurchaseOrder::factory()->create(['supplier_id' => Supplier::factory()]);
        PurchaseOrderItem::create(['purchase_order_id' => $po->id, 'item_id' => $used->id, 'quantity' => 1, 'unit_price' => 1, 'line_total' => 1]);
        $this->deleteJson("/api/v1/items/$used->id")->assertConflict();
    }
}
