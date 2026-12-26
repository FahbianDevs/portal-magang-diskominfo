<?php

namespace Tests\Feature;

use App\Models\LandingPageContent;
use Database\Seeders\LandingPageSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LandingPageSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_landing_page_seeder_creates_default_sections(): void
    {
        $this->seed(LandingPageSeeder::class);

        $this->assertDatabaseHas('landing_page_contents', [
            'section_key' => 'hero_title',
            'content' => 'Program Magang & PKL Diskominfo',
            'is_active' => true,
        ]);

        $this->assertDatabaseHas('landing_page_contents', [
            'section_key' => 'about_content',
            'is_active' => true,
        ]);

        $this->assertDatabaseHas('landing_page_contents', [
            'section_key' => 'features',
            'section_type' => 'json',
            'is_active' => true,
        ]);

        $this->assertGreaterThan(
            0,
            LandingPageContent::count()
        );
    }

    public function test_landing_page_seeder_is_idempotent(): void
    {
        $this->seed(LandingPageSeeder::class);
        $this->seed(LandingPageSeeder::class);

        $this->assertSame(
            1,
            LandingPageContent::where('section_key', 'hero_title')->count()
        );
    }
}
