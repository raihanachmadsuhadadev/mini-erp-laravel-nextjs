<?php

namespace Tests\Feature;

use App\Models\Item;
use App\Models\PurchaseOrder;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\User;
use App\Services\PurchaseOrderService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use RuntimeException;
use Tests\TestCase;

class PurchaseOrderTest extends TestCase
{
    use RefreshDatabase;

    private Supplier $supplier;

    private Item $item;

    protected function setUp(): void
    {
        parent::setUp();
        Sanctum::actingAs(User::factory()->create());
        $this->supplier = Supplier::factory()->create();
        $this->item = Item::factory()->create(['current_stock' => 10]);
    }

    private function payload(array $overrides = []): array
    {
        return [...['supplier_id' => $this->supplier->id, 'order_date' => '2026-08-14', 'notes' => 'Restock', 'items' => [['item_id' => $this->item->id, 'quantity' => 5, 'unit_price' => 12000]]], ...$overrides];
    }

    private function create(): PurchaseOrder
    {
        $id = $this->postJson('/api/v1/purchase-orders', $this->payload())->assertCreated()->json('data.id');

        return PurchaseOrder::findOrFail($id);
    }

    public function test_create_calculates_lines_subtotal_and_number(): void
    {
        $po = $this->create();
        $this->assertSame('PO-2026-0001', $po->po_number);
        $this->assertEquals(60000, $po->subtotal);
        $this->assertEquals(60000, $po->items()->first()->line_total);
    }

    public function test_draft_can_be_updated_and_ordered(): void
    {
        $po = $this->create();
        $this->patchJson("/api/v1/purchase-orders/$po->id", $this->payload(['notes' => 'Changed']))->assertOk()->assertJsonPath('data.notes', 'Changed');
        $this->postJson("/api/v1/purchase-orders/$po->id/order")->assertOk()->assertJsonPath('data.status', 'ordered');
    }

    public function test_ordered_po_cannot_be_edited(): void
    {
        $po = $this->create();
        $this->postJson("/api/v1/purchase-orders/$po->id/order");
        $this->patchJson("/api/v1/purchase-orders/$po->id", $this->payload())->assertConflict();
    }

    public function test_receive_updates_stock_movement_and_po(): void
    {
        $po = $this->create();
        $this->postJson("/api/v1/purchase-orders/$po->id/order");
        $this->postJson("/api/v1/purchase-orders/$po->id/receive")->assertOk()->assertJsonPath('data.status', 'received');
        $this->assertSame(15, $this->item->fresh()->current_stock);
        $this->assertDatabaseHas('stock_movements', ['item_id' => $this->item->id, 'type' => 'purchase_receipt', 'quantity' => 5, 'stock_before' => 10, 'stock_after' => 15]);
        $this->assertNotNull($po->fresh()->received_at);
    }

    public function test_receive_multiple_items_and_cannot_receive_twice(): void
    {
        $second = Item::factory()->create(['current_stock' => 20]);
        $po = app(PurchaseOrderService::class)->create($this->payload(['items' => [['item_id' => $this->item->id, 'quantity' => 5, 'unit_price' => 1], ['item_id' => $second->id, 'quantity' => 3, 'unit_price' => 1]]]));
        app(PurchaseOrderService::class)->order($po);
        $this->postJson("/api/v1/purchase-orders/$po->id/receive")->assertOk();
        $this->assertSame(23, $second->fresh()->current_stock);
        $this->postJson("/api/v1/purchase-orders/$po->id/receive")->assertConflict();
        $this->assertSame(15, $this->item->fresh()->current_stock);
    }

    public function test_draft_and_ordered_can_cancel_but_terminal_states_cannot_change(): void
    {
        $draft = $this->create();
        $this->postJson("/api/v1/purchase-orders/$draft->id/cancel")->assertJsonPath('data.status', 'cancelled');
        $this->postJson("/api/v1/purchase-orders/$draft->id/order")->assertConflict();
        $ordered = app(PurchaseOrderService::class)->create($this->payload());
        app(PurchaseOrderService::class)->order($ordered);
        $this->postJson("/api/v1/purchase-orders/$ordered->id/cancel")->assertJsonPath('data.status', 'cancelled');
        $this->postJson("/api/v1/purchase-orders/$ordered->id/receive")->assertConflict();
    }

    public function test_receive_rolls_back_all_stock_on_failure(): void
    {
        $second = Item::factory()->create(['current_stock' => 20]);
        $po = app(PurchaseOrderService::class)->create($this->payload(['items' => [['item_id' => $this->item->id, 'quantity' => 5, 'unit_price' => 1], ['item_id' => $second->id, 'quantity' => 3, 'unit_price' => 1]]]));
        app(PurchaseOrderService::class)->order($po);
        $calls = 0;
        StockMovement::creating(function () use (&$calls) {
            $calls++;
            if ($calls === 2) {
                throw new RuntimeException('Simulated failure');
            }
        });
        try {
            app(PurchaseOrderService::class)->receive($po);
            $this->fail('Expected failure');
        } catch (RuntimeException) {
        } finally {
            StockMovement::flushEventListeners();
        }$this->assertSame(10, $this->item->fresh()->current_stock);
        $this->assertSame(20, $second->fresh()->current_stock);
        $this->assertSame('ordered', $po->fresh()->status);
        $this->assertDatabaseCount('stock_movements', 0);
    }

    public function test_list_filters_and_detail_include_relationships(): void
    {
        $po = $this->create();
        $this->getJson('/api/v1/purchase-orders?status=draft&search=PO-2026')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson("/api/v1/purchase-orders/$po->id")->assertJsonPath('data.supplier.id', $this->supplier->id)->assertJsonCount(1,'data.items');
    }
}
