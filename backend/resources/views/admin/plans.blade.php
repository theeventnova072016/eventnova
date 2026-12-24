@extends('admin.layout')
@section('title', 'Plans and pricing')
@section('content')
<div class="heading"><div><h1>Plans & pricing</h1><p>Update the prices attached to new checkout orders.</p></div></div>
<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">@foreach($plans as $plan)<section class="card"><div class="toolbar"><strong>{{ $plan->name }}</strong><span class="badge">{{ strtoupper($plan->code) }}</span></div><form method="post" action="{{ route('admin.plans.update', $plan) }}">@csrf @method('PATCH')<div class="field"><label>Plan name</label><input name="name" value="{{ $plan->name }}" required></div><div class="field"><label>Price (PKR)</label><input type="number" min="0" name="price" value="{{ $plan->price }}" required></div><div class="field"><label>Description</label><textarea name="description">{{ $plan->description }}</textarea></div><label class="inline"><input type="checkbox" name="active" value="1" @checked($plan->active)> Available for new orders</label><p><button class="button">Save plan</button></p></form></section>@endforeach</div>
@endsection
