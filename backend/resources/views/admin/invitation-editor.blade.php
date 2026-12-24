@extends('admin.layout')
@section('title', 'Invitation editor')
@section('content')
@php
    $details = $content['details'] ?? [];
    $events = $content['events'] ?? $order->events ?? [];
    if (!$events) $events = [['type' => '', 'date' => '', 'time' => '', 'city' => '', 'venue' => '', 'map' => '', 'dress' => '']];
    $occasionFields = match ($order->occasion) {
        'Birthday' => ['celebrantFullName' => 'Birthday person’s full name', 'age' => 'Age turning'],
        'Full wedding', 'Engagement' => ['groom' => 'Groom’s full name', 'bride' => 'Bride’s full name', 'groomParents' => 'Groom’s parents', 'brideParents' => 'Bride’s parents', 'invitationFrom' => 'The invitation is from'],
        default => ['eventTitle' => 'Event name', 'hostName' => 'Host or organisation'],
    };
    $fields = $occasionFields + ['rsvp' => 'Guest replies (RSVP)', 'replyBy' => 'Reply by', 'guestPhone' => 'Number for guest questions', 'music' => 'Background music', 'photos' => 'Photos', 'story' => 'A message or your story'];
    if ($order->plan_code === 'bespoke') $fields += ['style' => 'Style you like', 'colours' => 'Colours', 'language' => 'Language', 'sections' => 'Sections you would like', 'inspiration' => 'Ideas and inspiration', 'neededBy' => 'Needed by'];
    $selectOptions = [
        'invitationFrom' => ['Groom’s family', 'Bride’s family', 'Both families', 'The couple'],
        'language' => ['English', 'Urdu', 'Both'],
        'rsvp' => ['Yes, add RSVP', 'No RSVP'],
        'music' => ['The template’s music', 'I will send a song', 'No music'],
        'photos' => ['I will send photos', 'No photos'],
    ];
@endphp
<div class="heading"><div><h1>{{ $draft ? 'Edit invitation draft' : 'Create invitation' }}</h1><p>Order {{ $order->order_number }} · {{ $order->customer_name }}</p></div><a class="button subtle" href="{{ route('admin.orders.show', $order) }}">← Back to order</a></div>
<section class="card" style="margin-bottom:18px"><div class="toolbar"><div><strong>Selected template</strong><div class="muted">This template was chosen with the order and is used to prepare the invitation.</div></div><span class="badge">{{ ucfirst($template?->category ?? $order->plan_code) }}</span></div><div class="form-grid"><div><span class="muted">Template</span><div><strong>{{ $template?->name ?? ($order->template_slug ?: 'Bespoke custom design') }}</strong></div></div><div><span class="muted">Occasion</span><div><strong>{{ $order->occasion ?: '—' }}</strong></div></div><div><span class="muted">Customer</span><div><strong>{{ $order->customer_name }}</strong></div></div></div></section>
<form method="post" action="{{ route('admin.orders.invitation.save', $order) }}">@csrf @method('PUT')
<section class="card"><div class="toolbar"><div><strong>Your occasion</strong><div class="muted">Edit the same occasion and wording captured on the checkout form.</div></div></div><div class="form-grid"><div class="field"><label>What is the invitation for?</label><select name="occasion" required>@foreach(['Full wedding','Birthday','Engagement','Corporate event','Other celebration'] as $occasion)<option value="{{ $occasion }}" @selected(old('occasion', $order->occasion) === $occasion)>{{ $occasion }}</option>@endforeach</select></div></div><div class="toolbar" style="margin-top:18px"><div><strong>Invitation wording</strong><div class="muted">Edit names, family wording, RSVP, music, photos and message from the checkout details.</div></div></div>
<div class="form-grid">@foreach($fields as $key => $label)<div class="field"><label>{{ $label }}</label>@if(isset($selectOptions[$key]))<select name="details[{{ $key }}]"><option value="">Select</option>@foreach($selectOptions[$key] as $option)<option value="{{ $option }}" @selected(old('details.'.$key, $details[$key] ?? '') === $option)>{{ $option }}</option>@endforeach</select>@elseif(in_array($key, ['story','inspiration','sections']))<textarea name="details[{{ $key }}]">{{ old('details.'.$key, $details[$key] ?? '') }}</textarea>@elseif(in_array($key, ['replyBy','neededBy']))<input type="date" name="details[{{ $key }}]" value="{{ old('details.'.$key, $details[$key] ?? '') }}">@else<input name="details[{{ $key }}]" value="{{ old('details.'.$key, $details[$key] ?? '') }}">@endif</div>@endforeach</div></section>
<section class="card" style="margin-top:18px"><div class="toolbar"><div><strong>Events and venues</strong><div class="muted">These event fields were copied from the original order and remain editable.</div></div></div>
@foreach($events as $index => $event)<div style="padding:15px 0;border-top:1px solid #edf0f4"><strong>Event {{ $index + 1 }}</strong><div class="form-grid"><div class="field"><label>Event</label><input name="events[{{ $index }}][type]" value="{{ old('events.'.$index.'.type', $event['type'] ?? '') }}"></div><div class="field"><label>Date</label><input type="date" name="events[{{ $index }}][date]" value="{{ old('events.'.$index.'.date', $event['date'] ?? '') }}"></div><div class="field"><label>Time</label><input type="time" name="events[{{ $index }}][time]" value="{{ old('events.'.$index.'.time', $event['time'] ?? '') }}"></div><div class="field"><label>City</label><input name="events[{{ $index }}][city]" value="{{ old('events.'.$index.'.city', $event['city'] ?? '') }}"></div><div class="field"><label>Venue</label><input name="events[{{ $index }}][venue]" value="{{ old('events.'.$index.'.venue', $event['venue'] ?? '') }}"></div><div class="field"><label>Google Maps link</label><input type="url" name="events[{{ $index }}][map]" value="{{ old('events.'.$index.'.map', $event['map'] ?? '') }}"></div><div class="field"><label>Dress code or colours</label><input name="events[{{ $index }}][dress]" value="{{ old('events.'.$index.'.dress', $event['dress'] ?? '') }}"></div></div></div>@endforeach
<p class="muted">To add or remove event rows, update the event list on the original order or add the event editor controls in this page.</p></section>
<div class="inline" style="margin-top:18px"><button class="button">Save invitation and generate customer link</button><a class="button subtle" href="{{ route('admin.orders.show', $order) }}">Cancel</a></div></form>
@endsection
