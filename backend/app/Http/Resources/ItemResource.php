<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return ['id' => $this->id, 'sku' => $this->sku, 'name' => $this->name, 'category' => $this->category, 'unit' => $this->unit, 'purchase_price' => $this->purchase_price, 'current_stock' => $this->current_stock, 'minimum_stock' => $this->minimum_stock, 'status' => $this->status, 'is_low_stock' => $this->is_low_stock, 'created_at' => $this->created_at];
    }
}
