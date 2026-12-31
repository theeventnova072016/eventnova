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
    $customerInvitationUrl = $draft?->public_token ? rtrim(config('eventnova.frontend_url'), '/').'/i/'.$draft->public_token : null;
    $isPublished = (bool) $draft?->published_at;
@endphp
<div class="heading"><div><h1>{{ $draft ? 'Edit invitation draft' : 'Create invitation' }}</h1><p>Order {{ $order->order_number }} · {{ $order->customer_name }}</p></div><a class="button subtle" href="{{ route('admin.orders.show', $order) }}">← Back to order</a></div>
@if($customerInvitationUrl)<section class="card" style="margin-bottom:18px"><div class="toolbar"><strong>Customer invitation link</strong><span class="badge {{ $isPublished ? 'completed' : 'pending' }}">{{ $isPublished ? 'Published' : 'Unpublished' }}</span></div><div><a href="{{ $customerInvitationUrl }}" target="_blank" rel="noreferrer" style="color:#1454f5;overflow-wrap:anywhere">{{ $customerInvitationUrl }}</a></div><p class="muted" style="margin-bottom:0">{{ $isPublished ? 'This link is live for the customer.' : 'This link will not open for the customer until the invitation is published.' }}</p></section>@endif
<section class="card" style="margin-bottom:18px"><div class="toolbar"><div><strong>Selected template</strong><div class="muted">This template was chosen with the order and is used to prepare the invitation.</div></div><span class="badge">{{ ucfirst($template?->category ?? $order->plan_code) }}</span></div><div class="form-grid"><div><span class="muted">Template</span><div><strong>{{ $template?->name ?? ($order->template_slug ?: 'Bespoke custom design') }}</strong></div></div><div><span class="muted">Occasion</span><div><strong>{{ $order->occasion ?: '—' }}</strong></div></div><div><span class="muted">Customer</span><div><strong>{{ $order->customer_name }}</strong></div></div></div></section>
<form method="post" action="{{ route('admin.orders.invitation.save', $order) }}">@csrf @method('PUT')
<section class="card"><div class="toolbar"><div><strong>Your occasion</strong><div class="muted">Edit the same occasion and wording captured on the checkout form.</div></div></div><div class="form-grid"><div class="field"><label>What is the invitation for?</label><select name="occasion" required>@foreach(['Full wedding','Birthday','Engagement','Corporate event','Other celebration'] as $occasion)<option value="{{ $occasion }}" @selected(old('occasion', $order->occasion) === $occasion)>{{ $occasion }}</option>@endforeach</select></div></div><div class="toolbar" style="margin-top:18px"><div><strong>Invitation wording</strong><div class="muted">Edit names, family wording, RSVP, music, photos and message from the checkout details.</div></div></div>
<div class="form-grid">@foreach($fields as $key => $label)<div class="field"><label>{{ $label }}</label>@if(isset($selectOptions[$key]))<select name="details[{{ $key }}]"><option value="">Select</option>@foreach($selectOptions[$key] as $option)<option value="{{ $option }}" @selected(old('details.'.$key, $details[$key] ?? '') === $option)>{{ $option }}</option>@endforeach</select>@elseif(in_array($key, ['story','inspiration','sections']))<textarea name="details[{{ $key }}]">{{ old('details.'.$key, $details[$key] ?? '') }}</textarea>@elseif(in_array($key, ['replyBy','neededBy']))<input type="date" name="details[{{ $key }}]" value="{{ old('details.'.$key, $details[$key] ?? '') }}">@else<input name="details[{{ $key }}]" value="{{ old('details.'.$key, $details[$key] ?? '') }}">@endif</div>@endforeach</div></section>
<section class="card" style="margin-top:18px"><div class="toolbar"><div><strong>Events and venues</strong><div class="muted">These event fields were copied from the original order and remain editable. Add or remove event rows as needed (up to 20).</div></div><button type="button" class="button subtle" id="add-event-row">+ Add event</button></div>
<div id="event-rows">
@foreach($events as $index => $event)<div class="event-row" style="padding:15px 0;border-top:1px solid #edf0f4"><div class="toolbar" style="margin-bottom:6px"><strong class="event-row-title">Event {{ $index + 1 }}</strong><button type="button" class="button danger remove-event-row">Remove event</button></div><div class="form-grid"><div class="field"><label>Event</label><input name="events[{{ $index }}][type]" value="{{ old('events.'.$index.'.type', $event['type'] ?? '') }}"></div><div class="field"><label>Date</label><input type="date" name="events[{{ $index }}][date]" value="{{ old('events.'.$index.'.date', $event['date'] ?? '') }}"></div><div class="field"><label>Time</label><input type="time" name="events[{{ $index }}][time]" value="{{ old('events.'.$index.'.time', $event['time'] ?? '') }}"></div><div class="field"><label>City</label><input name="events[{{ $index }}][city]" value="{{ old('events.'.$index.'.city', $event['city'] ?? '') }}"></div><div class="field"><label>Venue</label><input name="events[{{ $index }}][venue]" value="{{ old('events.'.$index.'.venue', $event['venue'] ?? '') }}"></div><div class="field"><label>Google Maps link</label><input type="url" name="events[{{ $index }}][map]" value="{{ old('events.'.$index.'.map', $event['map'] ?? '') }}"></div><div class="field"><label>Dress code or colours</label><input name="events[{{ $index }}][dress]" value="{{ old('events.'.$index.'.dress', $event['dress'] ?? '') }}"></div></div></div>@endforeach
</div></section>
<section class="card" style="margin-top:18px"><div class="toolbar"><div><strong>Publish</strong><div class="muted">Published invitations open at the customer link. Unpublished invitations stay saved here, but the customer link will not open.</div></div><span class="badge {{ $draft ? ($isPublished ? 'completed' : 'pending') : 'pending' }}">{{ $draft ? ($isPublished ? 'Published' : 'Unpublished') : 'Not created yet' }}</span></div><input type="hidden" name="publish" value="0"><label style="display:flex;gap:10px;align-items:flex-start;cursor:pointer"><input type="checkbox" name="publish" value="1" style="margin-top:3px" @checked(old('publish', $draft ? $isPublished : true))><span><strong>Publish this invitation</strong><br><span class="muted">Untick to save as unpublished (the customer link will show “not found” until you publish).</span></span></label></section>
<div class="inline" style="margin-top:18px"><button class="button">Save invitation</button><a class="button subtle" href="{{ route('admin.orders.show', $order) }}">Cancel</a></div></form>
<script>
(function () {
  var container = document.getElementById('event-rows');
  var addButton = document.getElementById('add-event-row');
  if (!container || !addButton) return;
  var maxRows = 20;
  function rows() { return Array.prototype.slice.call(container.querySelectorAll('.event-row')); }
  function reindex() {
    var current = rows();
    current.forEach(function (row, index) {
      var title = row.querySelector('.event-row-title');
      if (title) title.textContent = 'Event ' + (index + 1);
      row.querySelectorAll('input[name^="events["]').forEach(function (input) {
        input.name = input.name.replace(/^events\[\d+\]/, 'events[' + index + ']');
      });
      var remove = row.querySelector('.remove-event-row');
      if (remove) remove.disabled = current.length <= 1;
    });
    addButton.disabled = current.length >= maxRows;
  }
  addButton.addEventListener('click', function () {
    var current = rows();
    if (!current.length || current.length >= maxRows) return;
    var clone = current[current.length - 1].cloneNode(true);
    clone.querySelectorAll('input').forEach(function (input) { input.value = ''; });
    container.appendChild(clone);
    reindex();
    var first = clone.querySelector('input');
    if (first) first.focus();
  });
  container.addEventListener('click', function (event) {
    var button = event.target.closest('.remove-event-row');
    if (!button || rows().length <= 1) return;
    button.closest('.event-row').remove();
    reindex();
  });
  reindex();
})();
</script>
@endsection
