@extends('admin.layout')
@section('title', 'Create invitation template')
@section('content')
<div class="heading"><div><h1>Add invitation template</h1><p>Register an existing template in the catalogue.</p></div><a class="button subtle" href="{{ route('admin.invitations') }}">← Back to invitations</a></div>
@if($errors->any())<div class="alert" style="background:#fff0f0;color:#b93636">{{ $errors->first() }}</div>@endif
<section class="card"><strong>Add or update invitation</strong><form method="post" action="{{ route('admin.invitations.save') }}">@csrf<div class="form-grid"><div class="field"><label>URL slug</label><input name="slug" value="{{ old('slug') }}" placeholder="bloom" required></div><div class="field"><label>Display name</label><input name="name" value="{{ old('name') }}" placeholder="Bloom" required></div><div class="field"><label>Category</label><input name="category" value="{{ old('category') }}" placeholder="wedding" required></div><div class="field"><label>Image path</label><input name="image_path" value="{{ old('image_path') }}" placeholder="/templates/assets/bloom-cover.jpg"></div></div><label class="inline"><input type="checkbox" name="active" value="1" checked> Active in catalogue</label><p><button class="button">Save invitation</button></p></form></section>
@endsection
