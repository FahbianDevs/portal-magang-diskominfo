<?php

use App\Repositories\PendaftaranRepository;
use Illuminate\Contracts\Console\Kernel;

require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Kernel::class);
$kernel->bootstrap();

$repo = app(PendaftaranRepository::class);
$results = $repo->paginate(15, ['status' => 'diterima']);

foreach ($results as $r) {
    echo "ID: {$r->id} - Status: {$r->status}\n";
}
