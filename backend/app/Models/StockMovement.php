<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StockMovement extends Model
{
    use HasFactory;

    protected $fillable = ['item_id', 'type', 'quantity', 'stock_before', 'stock_after', 'reference_type', 'reference_id', 'notes'];

    public function item(): BelongsTo
    {
        return $this->belongsTo(Item::class);
    }
}
