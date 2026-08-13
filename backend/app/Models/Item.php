<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Item extends Model
{
    use HasFactory;

    protected $fillable = ['sku', 'name', 'category', 'unit', 'purchase_price', 'current_stock', 'minimum_stock', 'status'];

    protected function casts(): array
    {
        return ['purchase_price' => 'decimal:2', 'current_stock' => 'integer', 'minimum_stock' => 'integer'];
    }

    protected function isLowStock(): Attribute
    {
        return Attribute::get(fn () => $this->current_stock <= $this->minimum_stock);
    }

    public function purchaseOrderItems(): HasMany
    {
        return $this->hasMany(PurchaseOrderItem::class);
    }

    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class);
    }
}
