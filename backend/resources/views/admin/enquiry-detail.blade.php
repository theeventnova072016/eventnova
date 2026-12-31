@extends('admin.layout')
@section('title', 'Enquiry #'.$enquiry->id)
@section('content')
<div class="heading"><div><h1>Enquiry #{{ $enquiry->id }}</h1><p>Received {{ $enquiry->created_at?->format('d M Y, g:i A') }} · {{ $enquiry->name }}</p></div><a class="button subtle" href="{{ route('admin.enquiries') }}">← Back to enquiries</a></div>
<div class="grid" style="grid-template-columns:minmax(0,1.4fr) minmax(280px,.8fr);align-items:start">
    <div class="grid">
        <section class="card">
            <div class="toolbar"><strong>{{ $enquiry->subject }}</strong><span class="badge {{ $enquiry->status }}">{{ ucfirst($enquiry->status) }}</span></div>
            <div class="form-grid">
                <div><span class="muted">Name</span><div><strong>{{ $enquiry->name }}</strong></div></div>
                <div><span class="muted">Email</span><div><a href="mailto:{{ $enquiry->email }}" style="color:#1454f5;overflow-wrap:anywhere">{{ $enquiry->email }}</a></div></div>
                <div><span class="muted">Phone</span><div>{{ $enquiry->phone ?: '—' }}</div></div>
                <div><span class="muted">Source</span><div>{{ ucfirst($enquiry->source) }}</div></div>
            </div>
        </section>
        <section class="card">
            <div class="toolbar"><strong>Message</strong></div>
            <div class="enquiry-message">{{ $enquiry->message }}</div>
        </section>
    </div>
    <div class="grid">
        <section class="card">
            <div class="toolbar"><strong>Status</strong></div>
            <form method="post" action="{{ route('admin.enquiries.update', $enquiry) }}">
                @csrf
                @method('PATCH')
                <div class="field">
                    <label for="enquiry-status">Enquiry status</label>
                    <select id="enquiry-status" name="status">
                        @foreach($statuses as $option)
                            <option value="{{ $option }}" @selected($enquiry->status === $option)>{{ ucfirst($option) }}</option>
                        @endforeach
                    </select>
                </div>
                @error('status')<div class="muted" style="color:#b93636">{{ $message }}</div>@enderror
                <button class="button" type="submit" style="margin-top:10px">Update status</button>
            </form>
        </section>
        <section class="card">
            <div class="toolbar"><strong>Google Sheets</strong><span class="badge {{ $enquiry->google_sheet_status }}">{{ str_replace('_', ' ', ucfirst($enquiry->google_sheet_status)) }}</span></div>
            @if($enquiry->google_synced_at)
                <div class="muted">Synced {{ $enquiry->google_synced_at->format('d M Y, g:i A') }}</div>
            @endif
            @if($enquiry->google_sheet_error)
                <div class="enquiry-message" style="margin-top:8px;color:#b93636">{{ $enquiry->google_sheet_error }}</div>
            @endif
            @if($enquiry->google_sheet_status === 'not_configured')
                <div class="muted" style="margin-top:8px">Google Sheets sync is not configured yet. The enquiry is safely stored here.</div>
            @endif
            <form method="post" action="{{ route('admin.enquiries.retry-sync', $enquiry) }}" style="margin-top:14px">
                @csrf
                <button class="button subtle" type="submit">Retry Google Sheets sync</button>
            </form>
        </section>
    </div>
</div>
@endsection
