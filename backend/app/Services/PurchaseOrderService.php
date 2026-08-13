<?php

namespace App\Services;

use App\Models\Item;
use App\Models\PurchaseOrder;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

class PurchaseOrderService
{
    public function create(array $data): PurchaseOrder
    {
        return DB::transaction(fn () => $this->persist(new PurchaseOrder(['status' => 'draft']), $data));
    }

    public function update(PurchaseOrder $po, array $data): PurchaseOrder
    {
        if ($po->status !== 'draft') {
            throw new ConflictHttpException('Only draft purchase orders can be edited.');
        }

return DB::transaction(fn () => $this->persist($po, $data));
    }

    private function persist(PurchaseOrder $po, array $data): PurchaseOrder
    {
        $lines = $data['items'];
        unset($data['items']);
        $po->fill($data);
        $po->subtotal = 0;
        $po->save();
        if (! $po->po_number) {
            $po->po_number = sprintf('PO-%s-%04d', $po->order_date->format('Y'), $po->id);
            $po->save();
        }
        $po->items()->delete();
        $subtotal = 0;
        foreach ($lines as $line) {
            $total = $line['quantity'] * $line['unit_price'];
            $subtotal += $total;
            $po->items()->create([...$line, 'line_total' => $total]);
        }
        $po->update(['subtotal' => $subtotal]);

        return $po->load(['supplier', 'items.item']);
    }

    public function order(PurchaseOrder $po): PurchaseOrder
    {
        return $this->transition($po, 'draft', 'ordered');
    }

    public function cancel(PurchaseOrder $po): PurchaseOrder
    {
        if (! in_array($po->status, ['draft', 'ordered'], true)) {
            throw new ConflictHttpException('Purchase order cannot be cancelled from its current status.');
        }$po->update(['status' => 'cancelled']);

        return $po;
    }

    private function transition(PurchaseOrder $po, string $from, string $to): PurchaseOrder
    {
        if ($po->status !== $from) {
            throw new ConflictHttpException("Purchase order must be {$from}.");
        }if ($to === 'ordered' && ! $po->items()->exists()) {
            throw new ConflictHttpException('Purchase order must contain at least one item.');
        }$po->update(['status' => $to]);

        return $po;
    }

    public function receive(PurchaseOrder $po): PurchaseOrder
    {
        return DB::transaction(function () use ($po) {
            $locked = PurchaseOrder::query()->with('items')->lockForUpdate()->findOrFail($po->id);
            if ($locked->status !== 'ordered') {
                throw new ConflictHttpException('Only ordered purchase orders can be received.');
            }
            foreach ($locked->items as $line) {
                $item = Item::query()->lockForUpdate()->findOrFail($line->item_id);
                $before = $item->current_stock;
                $after = $before + $line->quantity;
                $item->update(['current_stock' => $after]);
                $item->stockMovements()->create(['type' => 'purchase_receipt', 'quantity' => $line->quantity, 'stock_before' => $before, 'stock_after' => $after, 'reference_type' => 'purchase_order', 'reference_id' => $locked->id, 'notes' => 'Received '.$locked->po_number]);
            }
            $locked->update(['status' => 'received', 'received_at' => now()]);

            return $locked->load(['supplier', 'items.item']);
        });
    }
}
