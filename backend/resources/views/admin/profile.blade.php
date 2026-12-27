@extends('admin.layout')
@section('title', 'Edit profile')
@section('content')
<div class="heading">
    <div><h1>Edit profile</h1><p>Update the name and email shown on your administrator profile.</p></div>
</div>
<section class="card" style="max-width:720px">
    <form method="post" action="{{ route('admin.profile.update') }}">
        @csrf
        @method('PUT')
        <div class="field">
            <label for="profile-name">Name</label>
            <input id="profile-name" name="name" value="{{ old('name', auth()->user()->name) }}" autocomplete="name" required maxlength="120">
            @error('name')<span class="muted" style="color:#b93636">{{ $message }}</span>@enderror
        </div>
        <div class="field">
            <label for="profile-email">Email address</label>
            <input id="profile-email" name="email" type="email" value="{{ old('email', auth()->user()->email) }}" autocomplete="email" required maxlength="254">
            @error('email')<span class="muted" style="color:#b93636">{{ $message }}</span>@enderror
        </div>
        <div class="inline" style="margin-top:18px">
            <button class="button" type="submit">Save profile</button>
            <a class="button subtle" href="{{ route('admin.dashboard') }}">Cancel</a>
        </div>
    </form>
</section>
@endsection
