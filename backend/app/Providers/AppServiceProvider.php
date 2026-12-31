<?php

namespace App\Providers;

use App\Models\AdminNotification;
use App\Models\Enquiry;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        View::composer('admin.layout', function ($view): void {
            $notifications = AdminNotification::whereNotNull('order_id')->latest()->take(6)->get();
            // Guarded so the layout keeps working before the enquiries
            // migration has run.
            $newEnquiryCount = 0;
            try {
                if (Schema::hasTable('enquiries')) {
                    $newEnquiryCount = Enquiry::where('status', 'new')->count();
                }
            } catch (\Throwable) {
                $newEnquiryCount = 0;
            }

            $view->with('adminNotifications', $notifications)
                ->with('adminNotificationCount', AdminNotification::whereNotNull('order_id')->whereNull('read_at')->count())
                ->with('newEnquiryCount', $newEnquiryCount);
        });
    }
}
