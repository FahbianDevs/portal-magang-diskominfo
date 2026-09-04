<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$repo = app(\App\Repositories\PendaftaranRepository::class);
$results = $repo->paginate(15, ['status' => 'diterima']);

foreach ($results as $r) {
    echo "ID: {$r->id} - Status: {$r->status}\n";
}
