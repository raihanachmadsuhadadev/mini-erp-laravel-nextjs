<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return ['sku' => ['sometimes', 'required', 'string', 'max:100', Rule::unique('items')->ignore($this->route('item'))], 'name' => ['sometimes', 'required', 'string', 'max:255'], 'category' => ['sometimes', 'required', 'string', 'max:100'], 'unit' => ['sometimes', 'required', 'string', 'max:50'], 'purchase_price' => ['sometimes', 'required', 'numeric', 'min:0'], 'minimum_stock' => ['sometimes', 'required', 'integer', 'min:0'], 'status' => ['sometimes', 'required', Rule::in(['active', 'inactive'])], 'current_stock' => ['prohibited']];
    }
}
