<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSupplierRequest;
use App\Http\Requests\UpdateSupplierRequest;
use App\Http\Resources\SupplierResource;
use App\Models\Supplier;
use Illuminate\Http\Request;

class SupplierController extends Controller
{
    public function index(Request $r)
    {
        $q = Supplier::query()->when($r->search, fn ($q, $v) => $q->where(fn ($q) => $q->where('code', 'like', "%$v%")->orWhere('name', 'like', "%$v%")))->when($r->status, fn ($q, $v) => $q->where('status', $v))->latest();

        return SupplierResource::collection($q->paginate(min((int) $r->input('per_page', 10), 50)));
    }

    public function store(StoreSupplierRequest $r)
    {
        return (new SupplierResource(Supplier::create($r->validated())))->response()->setStatusCode(201);
    }

    public function show(Supplier $supplier)
    {
        return new SupplierResource($supplier);
    }

    public function update(UpdateSupplierRequest $r, Supplier $supplier)
    {
        $supplier->update($r->validated());

        return new SupplierResource($supplier);
    }

    public function destroy(Supplier $supplier)
    {
        if ($supplier->purchaseOrders()->exists()) {
            return response()->json(['message' => 'Supplier cannot be deleted because it is used by purchase orders.'], 409);
        }$supplier->delete();

        return response()->noContent();
    }
}
