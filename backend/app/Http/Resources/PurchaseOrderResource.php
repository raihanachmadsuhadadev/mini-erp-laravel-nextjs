<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PurchaseOrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return ['id' => $this->id, 'po_number' => $this->po_number, 'supplier_id' => $this->supplier_id, 'supplier' => new SupplierResource($this->whenLoaded('supplier')), 'order_date' => $this->order_date?->toDateString(), 'status' => $this->status, 'notes' => $this->notes, 'subtotal' => $this->subtotal, 'received_at' => $this->received_at?->toISOString(), 'items_count' => $this->whenCounted('items'), 'items' => PurchaseOrderItemResource::collection($this->whenLoaded('items')), 'created_at' => $this->created_at];
    }
}
