'use client';

import { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function StudentNotificationsPage() {
  const [items, setItems] = useState([
    {
      id: 'n-1',
      title: 'Application EABD-2026-8F4K2 Updated',
      message: 'Your application status changed from PENDING to UNDER REVIEW.',
      isRead: false,
      time: '2 hours ago',
    },
    {
      id: 'n-2',
      title: 'AI Eligibility Check Ready',
      message: 'Top recommended countries: Germany (86%), UK (91%), Canada (74%).',
      isRead: true,
      time: '2 days ago',
    },
  ]);

  const markAll = () => {
    setItems((prev) => prev.map((x) => ({ ...x, isRead: true })));
    toast.success('All notifications marked as read');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1E3A5F]">Notifications</h1>
          <p className="text-sm text-slate-500">
            Updates on your applications, agency replies, and AI checks.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={markAll}>
          <CheckCheck className="h-4 w-4" /> Mark all as read
        </Button>
      </div>

      <div className="space-y-3">
        {items.map((n) => (
          <Card
            key={n.id}
            className={n.isRead ? 'bg-white' : 'border-sky-200 bg-sky-50/40'}
          >
            <CardContent className="p-4 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <Bell className="mt-0.5 h-4 w-4 text-[#2E75B6]" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{n.title}</h3>
                  <p className="text-sm text-slate-600">{n.message}</p>
                  <span className="text-xs text-slate-400">{n.time}</span>
                </div>
              </div>
              {!n.isRead && (
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) =>
                      prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x))
                    )
                  }
                  className="text-xs font-semibold text-[#2E75B6] hover:underline"
                >
                  Mark read
                </button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
