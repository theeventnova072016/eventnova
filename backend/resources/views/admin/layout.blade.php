<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>@yield('title', 'Admin') · EventNova</title><link rel="stylesheet" href="{{ asset('admin.css') }}?v={{ filemtime(public_path('admin.css')) }}"></head><body><div class="shell"><aside class="side"><a class="brand" href="{{ route('admin.dashboard') }}"><img src="/eventnova-header-logo.png" alt="EventNova"></a><div class="nav-label">WORKSPACE</div><nav class="nav">
<a href="{{ route('admin.dashboard') }}" class="{{ request()->routeIs('admin.dashboard') ? 'active' : '' }}"><i>◫</i>Overview</a>
<a href="{{ route('admin.orders') }}" class="{{ request()->routeIs('admin.orders*') ? 'active' : '' }}"><i>▤</i>Orders</a>
<a href="{{ route('admin.customers') }}" class="{{ request()->routeIs('admin.customers*') ? 'active' : '' }}"><i>◎</i>Customers</a>
<a href="{{ route('admin.enquiries') }}" class="{{ request()->routeIs('admin.enquiries*') ? 'active' : '' }}"><i>✉</i>Enquiries @if(!empty($newEnquiryCount))<span class="notif-count">{{ $newEnquiryCount }}</span>@endif</a>
<a href="{{ route('admin.invitations') }}" class="{{ request()->routeIs('admin.invitations*') ? 'active' : '' }}"><i>▧</i>Invitations</a>
<a href="{{ route('admin.plans') }}" class="{{ request()->routeIs('admin.plans*') ? 'active' : '' }}"><i>◈</i>Plans & pricing</a>
<div class="nav-label">WEBSITE</div><a href="{{ route('admin.settings') }}" class="{{ request()->routeIs('admin.settings*') ? 'active' : '' }}"><i>⚙</i>Site settings</a><a href="{{ route('admin.administrators') }}" class="{{ request()->routeIs('admin.administrators*') ? 'active' : '' }}"><i>♙</i>Administrators</a></nav><div class="side-foot">EventNova Commerce<br>Admin workspace</div></aside><main class="main"><header class="top"><strong>@yield('top', trim($__env->yieldContent('title', 'Overview')))</strong><div class="top-user">
<details class="notif-wrap"><summary class="icon-trigger" aria-label="Notifications" title="Notifications"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 20h4" stroke-linecap="round" stroke-linejoin="round"/></svg>@if($adminNotificationCount)<span class="bell-count">{{ $adminNotificationCount }}</span>@endif</summary>
<div class="notif-pop"><strong style="display:block;padding:8px 10px">Recent orders</strong>@forelse($adminNotifications as $notification)<a class="{{ $notification->read_at ? '' : 'is-unread' }}" href="{{ route('admin.orders.show', $notification->order_id) }}"><strong>{{ $notification->title }}</strong><div class="muted">{{ $notification->message }}</div></a>@empty<span class="muted" style="display:block;padding:8px 10px">No notifications yet.</span>@endforelse</div></details>
<details class="profile-wrap"><summary class="profile-trigger" aria-label="Account menu"><span class="avatar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20v-2a7 7 0 0 1 14 0v2" stroke-linecap="round"/></svg></span><span class="profile-name">{{ auth()->user()->name }}</span><span aria-hidden="true">⌄</span></summary>
<div class="profile-pop"><strong>{{ auth()->user()->name }}</strong><div class="muted">{{ auth()->user()->email }}</div><a class="profile-edit" href="{{ route('admin.profile.edit') }}">Edit profile</a><form method="post" action="{{ route('admin.logout') }}">@csrf<button class="profile-logout">Log out</button></form></div></details></div></header><div class="content">@if(session('success'))<div class="alert">{{ session('success') }}</div>@endif @yield('content')</div></main></div>
<script>
document.querySelectorAll('.top-user details').forEach(menu => {
  menu.addEventListener('toggle', () => {
    if (menu.open) document.querySelectorAll('.top-user details').forEach(other => { if (other !== menu) other.open = false; });
  });
});
document.addEventListener('click', event => {
  if (!event.target.closest('.top-user')) document.querySelectorAll('.top-user details[open]').forEach(menu => menu.open = false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') document.querySelectorAll('.top-user details[open]').forEach(menu => { menu.open = false; menu.querySelector('summary').focus(); });
});
</script></body></html>
