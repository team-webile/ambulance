<?php

namespace App\Filament\Resources\Customers;

use App\Enums\UserRole;
use App\Filament\Resources\Customers\Pages\ManageCustomers;
use App\Filament\Support\AccountFields;
use App\Models\User;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use UnitEnum;

/**
 * Customers sign up in the app. Admins can correct their details or disable an account;
 * customers change their own password.
 */
class CustomerResource extends Resource
{
    protected static ?string $model = User::class;

    protected static ?string $slug = 'customers';

    protected static ?string $modelLabel = 'customer';

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedUsers;

    protected static string|UnitEnum|null $navigationGroup = 'People';

    protected static ?int $navigationSort = 1;

    protected static ?string $recordTitleAttribute = 'name';

    protected static bool $isGloballySearchable = false;

    /**
     * @return Builder<Model>
     */
    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->where('role', UserRole::Customer->value);
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components(AccountFields::fields(withPassword: false));
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->modifyQueryUsing(fn (Builder $query) => $query->withCount('bookings'))
            ->columns([
                TextColumn::make('name')->weight('semibold')->description(fn (User $record) => $record->email)->searchable(['name', 'email', 'phone']),
                TextColumn::make('phone')->placeholder('-'),
                TextColumn::make('bookings_count')->label('Bookings')->alignCenter()->sortable(),
                TextColumn::make('created_at')->label('Joined')->date('M j, Y')->sortable(),
                AccountFields::activeColumn(),
            ])
            ->filters([
                TernaryFilter::make('is_active')->label('Active'),
            ])
            ->recordActions([
                EditAction::make(),
                AccountFields::toggleActiveAction(),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ManageCustomers::route('/'),
        ];
    }
}
