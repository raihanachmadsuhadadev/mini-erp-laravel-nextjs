<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\AdjustStockRequest;
use App\Http\Requests\StoreItemRequest;
use App\Http\Requests\UpdateItemRequest;
use App\Http\Resources\ItemResource;
use App\Http\Resources\StockMovementResource;
use App\Models\Item;
use App\Services\StockAdjustmentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ItemController extends Controller
{
    public function index(Request $r)
    {
        $q = Item::query()->when($r->search, fn ($q, $v) => $q->where(fn ($q) => $q->where('sku', 'like', "%$v%")->orWhere('name', 'like', "%$v%")))->when($r->status, fn ($q, $v) => $q->where('status', $v))->latest();

        return ItemResource::collection($q->paginate(min((int) $r->input('per_page', 10), 50)));
    }

    public function store(StoreItemRequest $r, StockAdjustmentService $s)
    {
        $data = $r->validated();
        $initial = (int) ($data['current_stock'] ?? 0);
        $data['current_stock'] = 0;
        $item = DB::transaction(function () use ($data, $initial, $s) {
            $item = Item::create($data);
            if ($initial > 0) {
                $s->adjust($item, 'adjustment_in', $initial, 'Initial stock');
            }

return $item->refresh();
        });

        return (new ItemResource($item))->response()->setStatusCode(201);
    }

    public function show(Item $item)
    {
        return new ItemResource($item);
    }

    public function update(UpdateItemRequest $r, Item $item)
    {
        $item->update($r->validated());

        return new ItemResource($item);
    }

    public function destroy(Item $item)
    {
        if ($item->purchaseOrderItems()->exists() || $item->stockMovements()->exists()) {
            return response()->json(['message' => 'Item cannot be deleted because it has transaction history.'], 409);
        }$item->delete();

        return response()->noContent();
    }

    public function adjust(AdjustStockRequest $r, Item $item, StockAdjustmentService $s)
    {
        $d = $r->validated();

        return (new StockMovementResource($s->adjust($item, $d['type'], $d['quantity'], $d['reason'])->load('item')))->response()->setStatusCode(200);
    }
}
