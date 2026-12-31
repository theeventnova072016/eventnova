@extends('admin.layout')
@section('title', 'Enquiries')
@section('content')
<div class="heading"><div><h1>Enquiries</h1><p>Messages submitted through the website contact form.</p></div></div>
<section class="card">
    <div class="toolbar"><strong>All enquiries</strong><span class="muted">{{ $enquiries->total() }} total @if($newCount) · {{ $newCount }} new @endif</span></div>
    <form method="get" action="{{ route('admin.enquiries') }}" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px">
        <div class="field" style="flex:1;min-width:220px">
            <label for="enquiry-search">Search name, email, subject or message</label>
            <input id="enquiry-search" name="q" type="search" value="{{ $search }}" maxlength="120" placeholder="Search enquiries">
        </div>
        <div class="field" style="min-width:160px">
            <label for="enquiry-status">Status</label>
            <select id="enquiry-status" name="status">
                <option value="">All statuses</option>
                @foreach($statuses as $option)
                    <option value="{{ $option }}" @selected($status === $option)>{{ ucfirst($option) }}</option>
                @endforeach
            </select>
        </div>
        <div style="display:flex;gap:10px;align-items:flex-end">
            <button class="button" type="submit">Search</button>
            @if($search !== '' || $status !== '')<a class="button subtle" href="{{ route('admin.enquiries') }}">Clear</a>@endif
        </div>
    </form>
    <div class="table-wrap">
        <table class="table">
            <thead><tr><th>Enquiry</th><th>Subject</th><th>Status</th><th>Google Sheet</th><th>Received</th><th>Actions</th></tr></thead>
            <tbody>
            @forelse($enquiries as $enquiry)
                <tr>
                    <td><strong>{{ $enquiry->name }}</strong><div class="muted">{{ $enquiry->email }}@if($enquiry->phone) · {{ $enquiry->phone }}@endif</div></td>
                    <td>{{ $enquiry->subject }}<div class="muted">{{ \Illuminate\Support\Str::limit($enquiry->message, 80) }}</div></td>
                    <td><span class="badge {{ $enquiry->status }}">{{ ucfirst($enquiry->status) }}</span></td>
                    <td><span class="badge {{ $enquiry->google_sheet_status }}">{{ str_replace('_', ' ', ucfirst($enquiry->google_sheet_status)) }}</span></td>
                    <td>{{ $enquiry->created_at?->format('M j, Y') }}<div class="muted">{{ $enquiry->created_at?->format('g:i A') }}</div></td>
                    <td><a class="button subtle" href="{{ route('admin.enquiries.show', $enquiry) }}">View details</a></td>
                </tr>
            @empty
                <tr><td colspan="6" class="muted">{{ ($search !== '' || $status !== '') ? 'No enquiries match your search.' : 'No enquiries yet. Website contact form submissions will appear here.' }}</td></tr>
            @endforelse
            </tbody>
        </table>
    </div>
    <div class="pagination">{{ $enquiries->links() }}</div>
</section>
@endsection
