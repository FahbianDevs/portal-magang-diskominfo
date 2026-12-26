<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CompletionAutomationSetting extends Model
{
    public const DEFAULT_POLICY = 'no_auto_with_pending_review';

    public const POLICIES = [
        'auto_without_evidence',
        'auto_if_report_submitted',
        'no_auto_with_pending_review',
    ];

    protected $fillable = [
        'policy',
    ];

    public static function current(): self
    {
        return self::firstOrCreate(
            ['id' => 1],
            ['policy' => self::DEFAULT_POLICY]
        );
    }
}
