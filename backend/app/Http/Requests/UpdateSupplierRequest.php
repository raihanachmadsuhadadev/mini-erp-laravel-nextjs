<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSupplierRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return ['code' => ['sometimes', 'required', 'string', 'max:100', Rule::unique('suppliers')->ignore($this->route('supplier'))], 'name' => ['sometimes', 'required', 'string', 'max:255'], 'contact_person' => ['nullable', 'string', 'max:255'], 'email' => ['nullable', 'email', 'max:255'], 'phone' => ['nullable', 'string', 'max:50'], 'address' => ['nullable', 'string', 'max:1000'], 'status' => ['sometimes', 'required', Rule::in(['active', 'inactive'])]];
    }
}
