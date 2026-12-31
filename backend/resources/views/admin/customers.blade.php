@extends('admin.layout')
@section('title', 'Customers')
@section('content')
<div class="heading"><div><h1>Customers</h1><p>Registered customer accounts. This list is read-only.</p></div></div>
<section class="card">
    <div class="toolbar"><strong>Customer accounts</strong><span class="muted">{{ $customers->total() }} total</span></div>
    <form method="get" action="{{ route('admin.customers') }}" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px">
        <div class="field" style="flex:1;min-width:220px">
            <label for="customer-search">Search by name or email</label>
            <input id="customer-search" name="q" type="search" value="{{ $search }}" maxlength="120" placeholder="Search by name or email">
        </div>
        <div style="display:flex;gap:10px;align-items:flex-end">
            <button class="button" type="submit">Search</button>
            @if($search !== '')<a class="button subtle" href="{{ route('admin.customers') }}">Clear</a>@endif
        </div>
    </form>
    <div class="table-wrap">
        <table class="table">
            <thead><tr><th>Customer</th><th>Email</th><th>Registered</th><th>Orders</th></tr></thead>
            <tbody>
            @forelse($customers as $customer)
                <tr>
                    <td><strong>{{ $customer->name }}</strong></td>
                    <td>{{ $customer->email }}</td>
                    <td>{{ $customer->created_at?->format('M j, Y') }}</td>
                    <td>{{ $customer->orders_count }}</td>
                </tr>
            @empty
                <tr><td colspan="4" class="muted">{{ $search !== '' ? 'No customers match your search.' : 'No customers have registered yet.' }}</td></tr>
            @endforelse
            </tbody>
        </table>
    </div>
    <div class="pagination">{{ $customers->links() }}</div>
</section>
@endsection
