<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Operator extends Model
{
    protected $fillable = ['name', 'contact_email', 'contact_phone'];

    public function users() { return $this->hasMany(User::class); }
    public function buses() { return $this->hasMany(Bus::class); }
}
