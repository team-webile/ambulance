<?php

namespace App\Filament\Resources\Admins;

use App\Enums\UserRole;
use App\Filament\Resources\Admins\Pages\ManageAdmins;
use App\Filament\Support\AccountFields;
use App\Models\User;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use UnitEnum;

/**
 * Admin panel accounts. An admin can't disable their own account.
 */
class AdminResource extends Resource
{
    protected static ?string $model = User::class;

    protected static ?string $slug = 'admins';

    protected static ?string $modelLabel = 'admin';

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedShieldCheck;

    protected static string|UnitEnum|null $navigationGroup = 'People';

    protected static ?int $navigationSort = 2;

    protected static ?string $recordTitleAttribute = 'name';

    protected static bool $isGloballySearchable = false;

    /**
     * @return Builder<Model>
     */
    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->where('role', UserRole::Admin->value);
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components(AccountFields::fields(withPassword: true));
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('name')
            ->columns([
                TextColumn::make('name')->weight('semibold')->description(fn (User $record) => $record->email)->searchable(['name', 'email']),
                TextColumn::make('phone')->placeholder('-'),
                AccountFields::activeColumn(),
            ])
            ->recordActions([
                EditAction::make()->after(fn (User $record, array $data) => AccountFields::afterSave($record, $data)),
                AccountFields::toggleActiveAction(),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ManageAdmins::route('/'),
        ];
    }
}
