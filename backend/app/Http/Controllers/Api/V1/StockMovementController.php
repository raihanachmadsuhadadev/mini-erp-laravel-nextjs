<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\StockMovementResource;
use App\Models\StockMovement;
use Illuminate\Http\Request;

class StockMovementController extends Controller
{
    public function __invoke(Request $r)
    {
        $q = StockMovement::with('item')->when($r->item_id, fn ($q, $v) => $q->where('item_id', $v))->when($r->type, fn ($q, $v) => $q->where('type', $v))->latest();

        return StockMovementResource::collection($q->paginate(min((int) $r->input('per_page', 10), 50)));
    }
}
