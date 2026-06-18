"use client";
import React, { useEffect, useState } from "react";
import { Bell, Home, Users, Calendar, DollarSign, BarChart3, Settings, LogOut, Sparkles } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";

const DEFAULT_TEMPLATES = [
  {
    name: "booking_confirmed_customer.html",
    title: "Customer Booking Confirmation",
    description: "Email sent to customers after booking confirmation.",
    html: '<html><body style="font-family: Arial, sans-serif; color: #111;"><h2>Booking Confirmed</h2><p>Hi {{ customerName }},</p><p>Your booking at <strong>{{ businessName }}</strong> is confirmed.</p><p><strong>Date & Time:</strong> {{ startTime }}<br/><strong>Booking ID:</strong> {{ bookingId }}</strong><br/><strong>Total:</strong> ${{ totalAmount }}</p><p>Present this email or QR code at arrival.</p></body></html>',
  },
  {
    name: "booking_confirmed_owner.html",
    title: "Owner Booking Notification",
    description: "Email sent to owners when a new booking is created.",
    html: '<html><body style="font-family: Arial, sans-serif; color: #111;"><h2>New Booking Received</h2><p>Hi {{ ownerName }},</p><p>You have received a new booking at <strong>{{ businessName }}</strong>.</p><p><strong>Date & Time:</strong> {{ startTime }}</strong><br/><strong>Booking ID:</strong> {{ bookingId }}</br><strong>Total:</strong> ${{ totalAmount }}</p><p>Please review and confirm the booking.</p></body></html>',
  },
];

function renderTemplate(template: string) {
  const data: Record<string, string> = {
    customerName: "Jane Doe",
    businessName: "Serene Salon & Spa",
    ownerName: "Ava Patel",
    startTime: new Date().toLocaleString(),
    bookingId: "BK-9421",
    totalAmount: "150.00",
  };
  return template.replace(/{{\s*([^}]+)\s*}}/g, (_m, key) => data[key.trim()] || "");
}

export default function AdminDashboard() {
  const { logout, user } = useAppStore();
  const [activePage, setActivePage] = useState("dashboard");

  const BACKEND_BASE = process.env.NEXT_PUBLIC_BACKEND_API_URL || "";

  const [notificationTemplates, setNotificationTemplates] = useState(DEFAULT_TEMPLATES);
  const [selectedTemplate, setSelectedTemplate] = useState(DEFAULT_TEMPLATES[0]);
  const [previewHtml, setPreviewHtml] = useState(renderTemplate(DEFAULT_TEMPLATES[0].html));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTemplates() {
      if (!BACKEND_BASE) return;
      try {
        setLoading(true);
        const res = await fetch(`${BACKEND_BASE}/api/admin/notifications/templates`);
        if (!res.ok) throw new Error("Failed to load templates");
        const data = await res.json();
        if (Array.isArray(data.templates) && data.templates.length) {
          const loaded = data.templates.map((name: string) => {
            const found = DEFAULT_TEMPLATES.find((t) => t.name === name);
            return found ?? { name, title: name, description: "Backend template", html: "" };
          });
          setNotificationTemplates(loaded);
          setSelectedTemplate(loaded[0]);
        }
      } catch (err: any) {
        setError(err?.message || String(err));
      } finally {
        setLoading(false);
      }
    }
    fetchTemplates();
  }, [BACKEND_BASE]);

  useEffect(() => {
    async function fetchPreview() {
      if (!BACKEND_BASE || !selectedTemplate?.name) {
        setPreviewHtml(renderTemplate(selectedTemplate.html || ""));
        return;
      }
      try {
        setLoading(true);
        const res = await fetch(`${BACKEND_BASE}/api/admin/notifications/templates/${encodeURIComponent(selectedTemplate.name)}/preview`);
        if (!res.ok) throw new Error(`Preview failed: ${res.statusText}`);
        const html = await res.text();
        setPreviewHtml(html);
      } catch (err: any) {
        setError(err?.message || String(err));
        setPreviewHtml(renderTemplate(selectedTemplate.html || ""));
      } finally {
        setLoading(false);
      }
    }
    fetchPreview();
  }, [BACKEND_BASE, selectedTemplate]);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-[#1C1C1C] fixed left-0 top-0 bottom-0 z-40 flex flex-col hidden lg:flex p-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center"><Sparkles className="w-4 h-4 text-white" /></div>
          <div>
            <div className="font-bold text-white">Salon<span className="text-[#D4B996]">Sphere</span></div>
            <div className="text-xs text-gray-400">Admin Console</div>
          </div>
        </div>
        <nav className="flex-1 space-y-2">
          {[{id:'dashboard',label:'Dashboard',icon:Home},{id:'templates',label:'Templates',icon:Bell},{id:'users',label:'Users',icon:Users}].map(i=> (
            <button key={i.id} onClick={()=>setActivePage(i.id)} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm ${activePage===i.id? 'bg-[#2D5A4D] text-white':'text-gray-300 hover:bg-white/5 hover:text-white'}`}>
              <i.icon className="w-4 h-4" />
              {i.label}
            </button>
          ))}
        </nav>
        <div className="mt-4">
          <button onClick={logout} className="w-full text-sm text-red-400">Sign Out</button>
        </div>
      </aside>

      <main className="flex-1 lg:ml-64 p-6">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">{activePage === 'templates' ? 'Templates' : 'Admin'}</h1>
            <p className="text-sm text-gray-500">SalonSphere Admin Console</p>
          </div>
        </header>

        {activePage === 'templates' && (
          <div className="grid lg:grid-cols-[320px_1fr] gap-6">
            <div className="bg-white rounded-2xl border p-5">
              <h3 className="font-semibold mb-4">Notification Templates</h3>
              <div className="space-y-3">
                {notificationTemplates.map((t) => (
                  <button key={t.name} onClick={() => setSelectedTemplate(t)} className={`w-full text-left p-3 rounded-lg border ${selectedTemplate?.name===t.name? 'border-[#2D5A4D] bg-[#F5FAF7]':'border-gray-100'}`}>
                    <div className="font-medium text-sm">{t.title}</div>
                    <div className="text-xs text-gray-500">{t.description}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold">Preview: {selectedTemplate?.title}</h3>
                  <div className="text-xs text-gray-500">Rendered with sample data</div>
                </div>
                <div className="text-xs px-2 py-1 rounded-full bg-emerald-50 text-emerald-600">HTML</div>
              </div>

              <div className="mb-4 rounded-2xl bg-slate-900 p-3 text-sm text-slate-100 overflow-auto">
                {loading ? <div className="text-center text-gray-300">Loading preview...</div> : <pre className="whitespace-pre-wrap break-words">{previewHtml}</pre>}
              </div>

              {error && <div className="mb-3 text-sm text-red-600">{error}</div>}

              <div className="rounded-2xl bg-gray-50 p-4 border">
                <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
              </div>
            </div>
          </div>
        )}

        {activePage !== 'templates' && (
          <div className="bg-white rounded-2xl border p-6">Basic admin content here.</div>
        )}
      </main>
    </div>
  );
}
