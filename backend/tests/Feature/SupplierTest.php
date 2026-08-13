<?php

namespace Tests\Feature;

use App\Models\PurchaseOrder;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SupplierTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Sanctum::actingAs(User::factory()->create());
    }

    public function test_supplier_crud_and_filter(): void
    {
        $payload = ['code' => 'SUP-1', 'name' => 'Nusantara Supply', 'status' => 'active'];
        $id = $this->postJson('/api/v1/suppliers', $payload)->assertCreated()->json('data.id');
        $this->patchJson("/api/v1/suppliers/$id", ['name' => 'Updated Supply'])->assertJsonPath('data.name', 'Updated Supply');
        $this->getJson('/api/v1/suppliers?search=SUP-1&status=active')->assertJsonCount(1, 'data');
        $this->deleteJson("/api/v1/suppliers/$id")->assertNoContent();
    }

    public function test_supplier_validation(): void
    {
        $this->postJson('/api/v1/suppliers', [])->assertUnprocessable();
    }

    public function test_referenced_supplier_cannot_be_deleted(): void
    {
        $supplier = Supplier::factory()->create();
        PurchaseOrder::factory()->create(['supplier_id' => $supplier]);
        $this->deleteJson("/api/v1/suppliers/$supplier->id")->assertConflict()->assertJsonPath('message', 'Supplier cannot be deleted because it is used by purchase orders.');
    }
}
