@extends('admin.layout')
@section('title', 'Invitations')
@section('content')
<div class="heading"><div><h1>Invitation catalogue</h1><p>Manage published invitations and catalogue templates.</p></div><a class="button" href="{{ route('admin.invitations.create') }}">＋ Add template</a></div>
<section class="card" style="margin-bottom:20px">
<div class="toolbar"><div><strong>Published order invitations</strong><div class="muted">Customer invitations created from orders.</div></div></div>
<div class="table-wrap"><table class="table"><thead><tr><th>Order</th><th>Customer</th><th>Template</th><th>Occasion</th><th>Published</th><th>Actions</th></tr></thead><tbody>
@forelse($publishedInvitations as $draft)
@php $order = $draft->order; $url = rtrim(config('eventnova.frontend_url'), '/').'/i/'.$draft->public_token; @endphp
@if($order)
<tr><td><a style="color:var(--blue)" href="{{ route('admin.orders.show', $order) }}">{{ $order->order_number }}</a></td><td>{{ $order->customer_name }}</td><td>{{ $draft->template_snapshot['name'] ?? $draft->template_slug ?? 'Custom' }}</td><td>{{ $order->occasion }}</td><td>{{ $draft->published_at->format('d M Y') }}</td><td><div class="inline" style="flex-wrap:wrap"><a class="button subtle" href="{{ route('admin.orders.show', $order) }}">Order details</a><a class="button" href="{{ $url }}" target="_blank" rel="noopener">Open link ↗</a><a class="button subtle" href="{{ route('admin.orders.invitation', $order) }}">Edit</a></div><div class="muted" style="overflow-wrap:anywhere;margin-top:6px">{{ $url }}</div></td></tr>
@endif
@empty<tr><td colspan="6" class="muted">No published invitations yet. Create one from an order.</td></tr>@endforelse
</tbody></table></div><div class="pagination">{{ $publishedInvitations->links() }}</div>
</section>
<h2 style="font-size:19px;margin:0 0 12px">Template catalogue</h2>
<section class="card" style="margin-top:18px">
<div class="table-wrap"><table class="table" style="min-width:480px">
<thead><tr><th>Invitation</th><th>Category</th><th>Template</th></tr></thead>
<tbody>
@forelse($invitations as $invitation)
<tr><td><strong>{{ $invitation->name }}</strong><div class="muted">{{ $invitation->slug }}</div></td>
<td>{{ ucfirst($invitation->category) }}</td>
<td><a style="color:var(--blue)" href="{{ rtrim(config('eventnova.frontend_url'), '/') }}/invitations/{{ $invitation->slug }}" target="_blank" rel="noopener noreferrer">Open template ↗</a></td></tr>
@empty<tr><td colspan="3" class="muted">No invitations added yet.</td></tr>@endforelse
</tbody></table></div></section>
@endsection
