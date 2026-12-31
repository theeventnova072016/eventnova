<?php

namespace App\Http\Controllers;

use App\Models\Enquiry;
use App\Services\GoogleSheetsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminEnquiryController extends Controller
{
    public function index(Request $request)
    {
        $search = trim((string) $request->query('q', ''));
        $status = (string) $request->query('status', '');

        $enquiries = Enquiry::query()
            ->search($search)
            ->status($status)
            ->latest('created_at')
            ->paginate(20)
            ->withQueryString();

        return view('admin.enquiries', [
            'enquiries' => $enquiries,
            'search' => $search,
            'status' => in_array($status, Enquiry::STATUSES, true) ? $status : '',
            'statuses' => Enquiry::STATUSES,
            'newCount' => Enquiry::where('status', 'new')->count(),
        ]);
    }

    public function show(Enquiry $enquiry)
    {
        // Deliberately no auto status change on view; admins set it explicitly.
        return view('admin.enquiry-detail', [
            'enquiry' => $enquiry,
            'statuses' => Enquiry::STATUSES,
        ]);
    }

    public function update(Request $request, Enquiry $enquiry): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(Enquiry::STATUSES)],
        ]);

        $enquiry->update(['status' => $data['status']]);

        return back()->with('success', 'Enquiry status updated to '.ucfirst($data['status']).'.');
    }

    public function retrySync(Enquiry $enquiry, GoogleSheetsService $googleSheets): RedirectResponse
    {
        $status = $googleSheets->syncEnquiry($enquiry->refresh());

        return back()->with('success', match ($status) {
            'synced' => 'Enquiry synced to Google Sheets.',
            'not_configured' => 'Google Sheets is not configured, so this enquiry was not synced.',
            default => 'Google Sheets sync failed again. Check the error below and try later.',
        });
    }
}
