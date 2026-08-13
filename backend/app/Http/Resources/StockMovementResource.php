<?php

namespace App\Http\Resources;

use App\Models\PurchaseOrder;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StockMovementResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $reference = null;
        if ($this->reference_type === 'purchase_order' && $this->reference_id) {
            $reference = PurchaseOrder::query()->whereKey($this->reference_id)->value('po_number');
        }

return ['id' => $this->id, 'item_id' => $this->item_id, 'item' => new ItemResource($this->whenLoaded('item')), 'type' => $this->type, 'quantity' => $this->quantity, 'stock_before' => $this->stock_before, 'stock_after' => $this->stock_after, 'reference' => $reference, 'notes' => $this->notes, 'created_at' => $this->created_at];
    }
}
