<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$request = \Illuminate\Http\Request::create('/api/v1/applications', 'GET', ['status' => 'diterima']);
$request->setUserResolver(function() { 
    return \App\Models\User::where('role', 'admin')->first(); 
});
$response = app()->handle($request);
echo $response->getContent();
