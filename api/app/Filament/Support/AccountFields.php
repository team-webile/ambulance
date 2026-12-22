<?php

namespace App\Filament\Support;

use App\Enums\UserRole;
use App\Models\User;
use Filament\Actions\Action;
use Filament\Actions\CreateAction;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Tables\Columns\IconColumn;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rules\Password;

/**
 * Form fields and actions shared by the Drivers, Customers and Admins pages. All three are rows in `users`.
 */
final class AccountFields
{
    /**
     * @return list<TextInput>
     */
    public static function fields(bool $withPassword): array
    {
        $fields = [
            TextInput::make('name')->required()->maxLength(255),
            TextInput::make('email')
                ->email()
                ->required()
                ->maxLength(255)
                ->unique(ignoreRecord: true)
                ->dehydrateStateUsing(fn (string $state) => strtolower(trim($state))),
            TextInput::make('phone')->tel()->maxLength(32),
        ];

        if ($withPassword) {
            $fields[] = TextInput::make('password')
                ->password()
                ->revealable()
                ->rule(Password::defaults())
                ->required(fn (string $operation) => $operation === 'create')
                ->dehydrated(fn (?string $state) => filled($state))
                ->helperText(fn (string $operation) => $operation === 'create'
                    ? 'At least 8 characters with letters and numbers. Share it with them securely.'
                    : 'Leave blank to keep the current password.');
        }

        return $fields;
    }

    /**
     * Creates the account with the given role. `role` isn't mass assignable, so it's set here.
     */
    public static function createAction(UserRole $role, string $label): CreateAction
    {
        return CreateAction::make()
            ->label($label)
            ->using(function (array $data) use ($role): User {
                $user = new User($data);
                $user->role = $role;
                $user->email_verified_at = now();
                $user->save();

                return $user;
            });
    }

    /**
     * After an edit that set a new password, sign the user out everywhere.
     *
     * @param  array<string, mixed>  $data
     */
    public static function afterSave(User $user, array $data): void
    {
        if (filled($data['password'] ?? null)) {
            $user->tokens()->delete();
        }
    }

    public static function activeColumn(): IconColumn
    {
        return IconColumn::make('is_active')->label('Active')->boolean();
    }

    /**
     * Disable or re-enable an account. Disabling signs them out of every device and takes a driver off duty.
     */
    public static function toggleActiveAction(): Action
    {
        return Action::make('toggleActive')
            ->label(fn (User $record) => $record->is_active ? 'Disable' : 'Enable')
            ->icon(fn (User $record) => $record->is_active ? 'heroicon-o-no-symbol' : 'heroicon-o-check-circle')
            ->color(fn (User $record) => $record->is_active ? 'danger' : 'gray')
            ->hidden(fn (User $record) => $record->is(Auth::user()))
            ->requiresConfirmation()
            ->modalHeading(fn (User $record) => ($record->is_active ? 'Disable ' : 'Enable ').$record->name.'?')
            ->modalDescription(fn (User $record) => $record->is_active
                ? 'They are signed out at once and can\'t sign in until you enable the account again. Their bookings and jobs are kept.'
                : 'They can sign in again with their current password.')
            ->action(function (User $record): void {
                $record->is_active = ! $record->is_active;

                if (! $record->is_active) {
                    $record->on_duty = false;
                    $record->tokens()->delete();
                }

                $record->save();
                Notification::make()->success()->title($record->is_active ? 'Account enabled.' : 'Account disabled.')->send();
            });
    }
}
