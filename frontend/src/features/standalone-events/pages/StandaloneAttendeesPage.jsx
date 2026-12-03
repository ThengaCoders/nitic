import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Users, 
  Search, 
  Download, 
  CheckCircle2, 
  Ticket,
  Copy,
  Check,
  Calendar
} from 'lucide-react';
import { mockDb } from '../../../data/mockData';
import SearchInput from '../../../components/ui/SearchInput';
import Button from '../../../components/ui/Button';
import EmptyState from '../../../components/ui/EmptyState';

export default function StandaloneAttendeesPage() {
  const { eventId } = useParams();
  const event = mockDb.getStandaloneEventById(eventId);
  const [attendees] = useState(() => mockDb.getAttendeesByEventId(eventId));
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState('ALL');
  const [copiedCode, setCopiedCode] = useState(null);

  const handleCopyCode = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleExportCsv = () => {
    if (!attendees || attendees.length === 0) return;
    const headers = ['Attendee Name', 'Email', 'Phone', 'Ticket Category', 'Ticket Code', 'Order ID', 'Registration Date', 'Status'];
    const rows = attendees.map((a) => [
      `"${a.name || ''}"`,
      `"${a.email || ''}"`,
      `"${a.phone || ''}"`,
      `"${a.ticketType || 'Standard Entry'}"`,
      `"${a.ticketCode || ''}"`,
      `"${a.orderId || ''}"`,
      `"${a.registrationDate || ''}"`,
      `"Confirmed"`
    ].join(','));

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${event?.name || 'standalone'}-attendees-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredAttendees = attendees.filter((a) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || (
      (a.name && a.name.toLowerCase().includes(q)) ||
      (a.email && a.email.toLowerCase().includes(q)) ||
      (a.ticketCode && a.ticketCode.toLowerCase().includes(q)) ||
      (a.orderId && a.orderId.toLowerCase().includes(q))
    );

    const matchesTier = tierFilter === 'ALL' || a.ticketType === tierFilter;
    return matchesSearch && matchesTier;
  });

  const uniqueTiers = Array.from(new Set(attendees.map(a => a.ticketType).filter(Boolean)));

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
              Attendees for {event?.name || 'Standalone Event'}
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-[#64748B] border border-slate-200">
              {attendees.length} registered
            </span>
          </div>
          <p className="text-sm text-[#64748B] mt-1">
            Confirmed participants and digital passes issued for this event.
          </p>
        </div>

        <Button
          variant="secondary"
          icon={<Download className="w-4 h-4" />}
          onClick={handleExportCsv}
        >
          Export Attendee List
        </Button>
      </div>

      {/* Search and Tier filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Attendee Name, Email, or Ticket Code..."
          />
        </div>
        {uniqueTiers.length > 0 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTierFilter('ALL')}
              className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                tierFilter === 'ALL'
                  ? 'bg-[#163B78] text-white border-[#163B78]'
                  : 'bg-white text-[#64748B] border-[#E5EAF1] hover:bg-slate-50'
              }`}
            >
              All Tiers ({attendees.length})
            </button>
            {uniqueTiers.map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                  tierFilter === tier
                    ? 'bg-[#163B78] text-white border-[#163B78]'
                    : 'bg-white text-[#64748B] border-[#E5EAF1] hover:bg-slate-50'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        )}
      </div>

      {filteredAttendees.length === 0 ? (
        <EmptyState
          title="No attendees found"
          description={searchQuery ? 'No attendees match your search query.' : 'Registered participants will appear here.'}
        />
      ) : (
        <div className="bg-white border border-[#E5EAF1] rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] border-b border-[#E5EAF1] text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Attendee</th>
                  <th className="py-3 px-4">Ticket Tier</th>
                  <th className="py-3 px-4">Ticket Pass Code</th>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Registered Date</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF1]">
                {filteredAttendees.map((att) => {
                  const initials = (att.name || 'U')
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase();

                  return (
                    <tr key={att.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 flex items-center justify-center font-bold text-xs shrink-0">
                            {initials}
                          </div>
                          <div>
                            <div className="font-semibold text-[#111827]">{att.name}</div>
                            <div className="text-xs text-[#64748B]">{att.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-[#111827]">
                        {att.ticketType || 'Standard Entry'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center gap-1.5 bg-[#F8FAFC] border border-[#E5EAF1] px-2.5 py-1 rounded-lg font-mono text-xs font-bold text-[#2563EB]">
                          <span>{att.ticketCode}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(att.ticketCode)}
                            className="text-slate-400 hover:text-[#2563EB] transition-colors p-0.5 rounded cursor-pointer"
                            title="Copy ticket code"
                          >
                            {copiedCode === att.ticketCode ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#64748B]">
                        {att.orderId || 'ORD-DIRECT'}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#64748B]">
                        {att.registrationDate || '2026-10-14'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Confirmed
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
