@extends('admin.layout')
@section('title', 'Administrators')
@section('content')
<div class="heading"><div><h1>Administrators</h1><p>Create staff access and manage administrator profile details.</p></div></div>
@if($errors->has('administrator'))<div class="alert" style="background:#fdeaea;color:#b93636">{{ $errors->first('administrator') }}</div>@endif
<section class="card" style="max-width:820px;margin-bottom:20px">
    <div class="toolbar"><strong>Add administrator</strong><span class="muted">Password must be at least 12 characters</span></div>
    <form method="post" action="{{ route('admin.administrators.create') }}">
        @csrf
        <div class="form-grid">
            <div class="field"><label for="new-name">Full name</label><input id="new-name" name="name" value="{{ old('name') }}" required maxlength="120" autocomplete="name">@error('name')<span class="muted" style="color:#b93636">{{ $message }}</span>@enderror</div>
            <div class="field"><label for="new-email">Email address</label><input id="new-email" name="email" type="email" value="{{ old('email') }}" required maxlength="254" autocomplete="email">@error('email')<span class="muted" style="color:#b93636">{{ $message }}</span>@enderror</div>
            <div class="field"><label for="new-password">Password</label><input id="new-password" name="password" type="password" required minlength="12" autocomplete="new-password">@error('password')<span class="muted" style="color:#b93636">{{ $message }}</span>@enderror</div>
            <div class="field"><label for="new-password-confirmation">Confirm password</label><input id="new-password-confirmation" name="password_confirmation" type="password" required minlength="12" autocomplete="new-password"></div>
        </div>
        <button class="button" type="submit">Create administrator</button>
    </form>
</section>
<section class="card">
    <div class="toolbar"><strong>Administrator accounts</strong><span class="muted">{{ $administrators->count() }} accounts</span></div>
    <div class="grid" style="gap:14px">
        @forelse($administrators as $administrator)
            <article style="border:1px solid var(--line);border-radius:12px;padding:16px">
                <form method="post" action="{{ route('admin.administrators.update', $administrator) }}">
                    @csrf @method('PATCH')
                    <div class="form-grid">
                        <div class="field"><label for="name-{{ $administrator->id }}">Name</label><input id="name-{{ $administrator->id }}" name="name" value="{{ $administrator->name }}" required maxlength="120"></div>
                        <div class="field"><label for="email-{{ $administrator->id }}">Email</label><input id="email-{{ $administrator->id }}" name="email" type="email" value="{{ $administrator->email }}" required maxlength="254"></div>
                        <div class="field"><label for="password-{{ $administrator->id }}">New password <span class="muted">(leave blank to keep current)</span></label><input id="password-{{ $administrator->id }}" name="password" type="password" minlength="12" autocomplete="new-password"></div>
                        <div class="field"><label for="password-confirmation-{{ $administrator->id }}">Confirm new password</label><input id="password-confirmation-{{ $administrator->id }}" name="password_confirmation" type="password" minlength="12" autocomplete="new-password"></div>
                    </div>
                    <div class="inline" style="justify-content:space-between;margin-top:8px"><span class="muted">Added {{ $administrator->created_at?->format('M j, Y') }}{{ $administrator->is(auth()->user()) ? ' · You' : '' }}</span><div class="inline"><button class="button subtle" type="submit">Save changes</button>@if(!$administrator->is(auth()->user()) && $administrators->count() > 1)<button class="button danger" type="submit" form="remove-admin-{{ $administrator->id }}">Remove</button>@endif</div></div>
                </form>
                @if(!$administrator->is(auth()->user()) && $administrators->count() > 1)
                    <form id="remove-admin-{{ $administrator->id }}" method="post" action="{{ route('admin.administrators.delete', $administrator) }}" onsubmit="return confirm('Remove this administrator account?')">@csrf @method('DELETE')</form>
                @endif
            </article>
        @empty
            <p class="muted">No administrator accounts found.</p>
        @endforelse
    </div>
</section>
@endsection
