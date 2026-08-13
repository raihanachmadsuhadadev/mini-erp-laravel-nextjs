<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SupplierResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return ['id' => $this->id, 'code' => $this->code, 'name' => $this->name, 'contact_person' => $this->contact_person, 'email' => $this->email, 'phone' => $this->phone, 'address' => $this->address, 'status' => $this->status, 'created_at' => $this->created_at];
    }
}
