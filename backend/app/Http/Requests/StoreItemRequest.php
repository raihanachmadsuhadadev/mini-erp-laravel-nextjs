<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return ['sku' => ['required', 'string', 'max:100', 'unique:items,sku'], 'name' => ['required', 'string', 'max:255'], 'category' => ['required', 'string', 'max:100'], 'unit' => ['required', 'string', 'max:50'], 'purchase_price' => ['required', 'numeric', 'min:0'], 'current_stock' => ['sometimes', 'integer', 'min:0'], 'minimum_stock' => ['required', 'integer', 'min:0'], 'status' => ['required', Rule::in(['active', 'inactive'])]];
    }
}
