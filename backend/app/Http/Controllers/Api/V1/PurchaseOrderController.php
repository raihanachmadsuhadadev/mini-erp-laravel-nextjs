<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePurchaseOrderRequest;
use App\Http\Requests\UpdatePurchaseOrderRequest;
use App\Http\Resources\PurchaseOrderResource;
use App\Models\PurchaseOrder;
use App\Services\PurchaseOrderService;
use Illuminate\Http\Request;

class PurchaseOrderController extends Controller
{
    public function index(Request $r)
    {
        $q = PurchaseOrder::with('supplier')->withCount('items')->when($r->search, fn ($q, $v) => $q->where('po_number', 'like', "%$v%"))->when($r->status, fn ($q, $v) => $q->where('status', $v))->when($r->supplier_id, fn ($q, $v) => $q->where('supplier_id', $v))->latest();

        return PurchaseOrderResource::collection($q->paginate(min((int) $r->input('per_page', 10), 50)));
    }

    public function store(StorePurchaseOrderRequest $r, PurchaseOrderService $s)
    {
        return (new PurchaseOrderResource($s->create($r->validated())))->response()->setStatusCode(201);
    }

    public function show(PurchaseOrder $purchaseOrder)
    {
        return new PurchaseOrderResource($purchaseOrder->load(['supplier', 'items.item']));
    }

    public function update(UpdatePurchaseOrderRequest $r, PurchaseOrder $purchaseOrder, PurchaseOrderService $s)
    {
        return new PurchaseOrderResource($s->update($purchaseOrder, $r->validated()));
    }

    public function order(PurchaseOrder $purchaseOrder, PurchaseOrderService $s)
    {
        return new PurchaseOrderResource($s->order($purchaseOrder)->load(['supplier', 'items.item']));
    }

    public function receive(PurchaseOrder $purchaseOrder, PurchaseOrderService $s)
    {
        return new PurchaseOrderResource($s->receive($purchaseOrder));
    }

    public function cancel(PurchaseOrder $purchaseOrder, PurchaseOrderService $s)
    {
        return new PurchaseOrderResource($s->cancel($purchaseOrder)->load(['supplier', 'items.item']));
    }
}
