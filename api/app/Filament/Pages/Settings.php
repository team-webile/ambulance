<?php

namespace App\Filament\Pages;

use App\Support\AppSettings;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Components\Actions;
use Filament\Schemas\Components\EmbeddedSchema;
use Filament\Schemas\Components\Form;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;

/**
 * Company details, quote expiry and the legal text the apps show. Stored in the settings table (App\Support\AppSettings).
 *
 * @property-read Schema $form
 */
class Settings extends Page
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCog6Tooth;

    protected static ?int $navigationSort = 100;

    protected static ?string $title = 'Settings';

    /**
     * @var array<string, mixed>|null
     */
    public ?array $data = [];

    public function mount(): void
    {
        $this->form->fill(AppSettings::all());
    }

    public function form(Schema $schema): Schema
    {
        return $schema
            ->statePath('data')
            ->components([
                Section::make('Company')
                    ->description('Shown in the apps and emails, so customers know how to reach you.')
                    ->columns(2)
                    ->schema([
                        TextInput::make('company_name')->required()->maxLength(100),
                        TextInput::make('contact_email')->email()->maxLength(255),
                        TextInput::make('contact_phone')->tel()->maxLength(32),
                    ]),
                Section::make('Quotes')
                    ->schema([
                        TextInput::make('quote_expiry_hours')
                            ->label('Quotes stay valid for (hours)')
                            ->helperText('Customers can\'t pay an expired quote; send a new one instead. 0 means quotes never expire. Changes apply to quotes sent from now on.')
                            ->integer()
                            ->minValue(0)
                            ->maxValue(24 * 90)
                            ->required(),
                    ]),
                Section::make('Legal text')
                    ->description('Plain text. Leave a blank line between paragraphs.')
                    ->schema([
                        Textarea::make('terms_text')->label('Terms of service')->rows(10)->maxLength(50000),
                        Textarea::make('privacy_text')->label('Privacy policy')->rows(10)->maxLength(50000),
                    ]),
            ]);
    }

    public function content(Schema $schema): Schema
    {
        return $schema->components([
            Form::make([EmbeddedSchema::make('form')])
                ->id('form')
                ->livewireSubmitHandler('save')
                ->footer([
                    Actions::make([Action::make('save')->label('Save settings')->submit('save')->keyBindings(['mod+s'])]),
                ]),
        ]);
    }

    public function save(): void
    {
        AppSettings::save($this->form->getState());

        Notification::make()->success()->title('Settings saved')->send();
    }
}
