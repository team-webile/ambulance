<?php

namespace App\DataTables;

use App\Models\Hospital;
use Yajra\DataTables\Html\Button;
use Yajra\DataTables\Html\Column;
use Yajra\DataTables\Html\Editor\Editor;
use Yajra\DataTables\Html\Editor\Fields;
use Yajra\DataTables\Services\DataTable;

use App\Traits\DataTableTrait;

class HospitalDataTable extends DataTable
{
    use DataTableTrait;
    /**
     * Build DataTable class.
     *
     * @param mixed $query Results from query() method.
     * @return \Yajra\DataTables\DataTableAbstract
     */
    public function dataTable($query)
    {
        return datatables()
            ->eloquent($query)
            ->addIndexColumn()
            ->addColumn('action', 'hospital.action')
            ->editColumn('address', function ($hospital) {
                $address = $hospital->address;
                $shortAddress = strlen($address) > 20 ? substr($address, 0, 20) . '...' : $address;
                $encodedAddress = urlencode($address);
                return '<a href="https://www.google.com/maps/search/?api=1&query=' . $encodedAddress . '" target="_blank" class="text-primary">' . $shortAddress . '</a>';
            })
            ->rawColumns([ 'action', 'address' ]);
    }

    /**
     * Get query source of dataTable.
     *
     * @param \App\Models\Coupon $model
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public function query()
    {
        $model = Hospital::query();
        return $this->applyScopes($model);
    }

    /**
     * Get columns.
     *
     * @return array
     */
    protected function getColumns()
    {
        return [
            Column::make('DT_RowIndex')
                ->searchable(false)
                ->title(__('message.srno'))
                ->orderable(false)
                ->width(60),
            Column::make('hsp_name')->title( __('message.name') ),
            Column::make('address')->title( __('message.address') ), 
            Column::computed('action')
                  ->exportable(false)
                  ->printable(false)
                  ->width(60)
                  ->addClass('text-center'),
        ];
    }

    /**
     * Get filename for export.
     *
     * @return string
     */
    protected function filename()
    {
        return 'Hospitals_' . date('YmdHis');
    }
}
