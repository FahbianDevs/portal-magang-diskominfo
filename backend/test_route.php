<?php

use App\Models\User;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Http\Request;

require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Kernel::class);
$kernel->bootstrap();

$request = Request::create('/api/v1/applications', 'GET', ['status' => 'diterima']);
$request->setUserResolver(function () {
    return User::where('role', 'admin')->first();
});
$response = app()->handle($request);
echo $response->getContent();
