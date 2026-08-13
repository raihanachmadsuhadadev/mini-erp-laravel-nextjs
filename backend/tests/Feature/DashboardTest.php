<?php

namespace Tests\Feature;

use App\Models\Item;
use App\Models\PurchaseOrder;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_returns_metrics_and_recent_lists(): void
    {
        Sanctum::actingAs(User::factory()->create());
        Item::factory()->create(['current_stock' => 2, 'minimum_stock' => 5]);
        Item::factory()->create(['current_stock' => 20, 'minimum_stock' => 5]);
        $supplier = Supplier::factory()->create(['status' => 'active']);
        PurchaseOrder::factory()->create(['supplier_id' => $supplier, 'status' => 'ordered']);
        StockMovement::factory()->create();
        $this->getJson('/api/v1/dashboard')->assertOk()->assertJsonPath('summary.total_items', 3)->assertJsonPath('summary.low_stock_items', 1)->assertJsonPath('summary.active_suppliers', 1)->assertJsonPath('summary.open_purchase_orders', 1)->assertJsonStructure(['low_stock_items', 'recent_purchase_orders', 'recent_stock_movements']);
    }
}
