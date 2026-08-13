<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PurchaseOrderItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return ['id' => $this->id, 'item_id' => $this->item_id, 'item' => new ItemResource($this->whenLoaded('item')), 'quantity' => $this->quantity, 'unit_price' => $this->unit_price, 'line_total' => $this->line_total];
    }
}
