<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = \App\Models\User::where('email', 'ghifariderrielaryasatya@gmail.com')->first();
echo "Role: " . ($user ? $user->role : 'Not found');
