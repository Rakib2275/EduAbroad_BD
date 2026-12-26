'use client';

import { useState } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    toast.success('Thank you! Your message has been received by our support team.');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-[#1E3A5F]">Contact Support</h1>
      <p className="mt-2 text-sm text-slate-600">
        Have questions about agency verification, student profiles, or technical issues?
      </p>

      <div className="mt-8 grid gap-8 md:grid-cols-3">
        <div className="space-y-4">
          <Card>
            <CardContent className="p-5 space-y-4 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 mt-0.5 text-[#2E75B6]" />
                <div>
                  <p className="font-semibold text-slate-900">Email</p>
                  <p>support@eduabroadbd.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 mt-0.5 text-[#2E75B6]" />
                <div>
                  <p className="font-semibold text-slate-900">Phone</p>
                  <p>+880 1700-000000</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 mt-0.5 text-[#2E75B6]" />
                <div>
                  <p className="font-semibold text-slate-900">Office</p>
                  <p>Dhaka, Bangladesh</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="md:col-span-2">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Full Name</Label>
                  <Input required placeholder="Your name" />
                </div>
                <div>
                  <Label>Email Address</Label>
                  <Input type="email" required placeholder="you@example.com" />
                </div>
              </div>
              <div>
                <Label>Subject</Label>
                <Input required placeholder="How can we help?" />
              </div>
              <div>
                <Label>Message</Label>
                <Textarea required placeholder="Write your message..." />
              </div>
              <Button type="submit" disabled={sent}>
                {sent ? 'Message Sent' : 'Send Message'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
