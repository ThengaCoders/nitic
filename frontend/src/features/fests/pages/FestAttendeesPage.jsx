import React, { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Users, 
  Search, 
  Download, 
  Ticket,
  Copy,
  Check,
  Calendar,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { mockDb } from '../../../data/mockData';
import SearchInput from '../../../components/ui/SearchInput';
import Button from '../../../components/ui/Button';
import EmptyState from '../../../components/ui/EmptyState';

export default function FestAttendeesPage() {
  const { festId } = useParams();
  const fest = mockDb.getFestById(festId);
  const childEvents = useMemo(() => mockDb.getChildEventsByFest(festId), [festId]);

  const [attendees] = useState(() => mockDb.getAttendeesByFest(festId));
  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState('ALL');
  const [copiedCode, setCopiedCode] = useState(null);

  // Copy ticket code to clipboard
  const handleCopyCode = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Real CSV Export
  const handleExportCsv = () => {
    if (!attendees || attendees.length === 0) return;
    const headers = ['Attendee Name', 'Email', 'Phone', 'Event', 'Ticket Category', 'Ticket Code', 'Order ID', 'Registration Date', 'Status'];
    const rows = attendees.map((a) => [
      `"${a.name || ''}"`,
      `"${a.email || ''}"`,
      `"${a.phone || ''}"`,
      `"${a.eventName || ''}"`,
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
    link.setAttribute('download', `${fest?.name || 'fest'}-attendees-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Filtered Attendees list
  const filteredAttendees = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return attendees.filter((a) => {
      const matchesSearch = !q || (
        (a.name && a.name.toLowerCase().includes(q)) ||
        (a.email && a.email.toLowerCase().includes(q)) ||
        (a.ticketCode && a.ticketCode.toLowerCase().includes(q)) ||
        (a.orderId && a.orderId.toLowerCase().includes(q)) ||
        (a.eventName && a.eventName.toLowerCase().includes(q))
      );

      const matchesEvent = eventFilter === 'ALL' || a.eventId === eventFilter;

      return matchesSearch && matchesEvent;
    });
  }, [attendees, searchQuery, eventFilter]);

  const totalCount = attendees.length;

  return (
    <div className="space-y-6 text-left">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
              Attendees for {fest?.name || 'Fest'}
            </h2>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200">
              {totalCount} registered
            </span>
          </div>
          <p className="text-sm text-[#64748B] mt-1">
            Directory of registered participants and issued digital passes across all {fest?.name} events.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <Button
            variant="secondary"
            icon={<Download className="w-4 h-4" />}
            onClick={handleExportCsv}
          >
            Export Attendee List
          </Button>
        </div>
      </div>

      {/* Metrics Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="p-4 bg-white rounded-2xl border border-[#E5EAF1] shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#64748B] mb-1">
            <span>Total Attendees</span>
            <Users className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="text-2xl font-extrabold text-[#111827] tracking-tight">{totalCount}</div>
          <div className="text-[11px] text-[#64748B] mt-1">Confirmed registrations</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-[#E5EAF1] shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#64748B] mb-1">
            <span>Passes Issued</span>
            <Ticket className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 tracking-tight">{totalCount}</div>
          <div className="text-[11px] text-emerald-700 font-medium mt-1">100% digitally delivered</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-[#E5EAF1] shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#64748B] mb-1">
            <span>Sub-Events</span>
            <Calendar className="w-4 h-4 text-[#163B78]" />
          </div>
          <div className="text-2xl font-extrabold text-[#111827] tracking-tight">{childEvents.length}</div>
          <div className="text-[11px] text-[#64748B] mt-1">Participating competitions & shows</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-[#E5EAF1] shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#64748B] mb-1">
            <span>Registration Status</span>
            <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="text-2xl font-extrabold text-[#111827] tracking-tight">Active</div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-1">Bookings confirmed</div>
        </div>
      </div>

      {/* Search and Filters Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E5EAF1] shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Input */}
          <div className="flex-1">
            <SearchInput
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Attendee Name, Email, Ticket Code (e.g. RGM-1001), or Order ID..."
            />
          </div>

          {/* Sub-Event Selector Dropdown */}
          <div className="w-full sm:w-64">
            <select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="w-full px-3 py-2.5 text-xs font-semibold rounded-xl border border-[#E5EAF1] bg-[#F8FAFC] text-[#111827] focus:outline-none focus:border-[#2563EB] cursor-pointer"
            >
              <option value="ALL">All Fest Events ({childEvents.length})</option>
              {childEvents.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Attendees Table */}
      {filteredAttendees.length === 0 ? (
        <EmptyState
          title="No attendees found"
          description={
            searchQuery || eventFilter !== 'ALL'
              ? 'No attendees match the selected search terms or filters.'
              : `No attendees have registered for ${fest?.name || 'this fest'} yet.`
          }
          actionLabel={searchQuery || eventFilter !== 'ALL' ? 'Clear Filters' : undefined}
          onAction={() => {
            setSearchQuery('');
            setEventFilter('ALL');
          }}
        />
      ) : (
        <div className="bg-white border border-[#E5EAF1] rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] border-b border-[#E5EAF1] text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Attendee Name</th>
                  <th className="py-3.5 px-4">Event & Category</th>
                  <th className="py-3.5 px-4">Ticket Pass Code</th>
                  <th className="py-3.5 px-4">Order ID</th>
                  <th className="py-3.5 px-4">Registered Date</th>
                  <th className="py-3.5 px-4 text-right">Pass Status</th>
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
                    <tr key={att.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Name & Email */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 flex items-center justify-center font-bold text-xs shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-[#111827] truncate">{att.name}</div>
                            <div className="text-xs text-[#64748B] truncate">{att.email}</div>
                          </div>
                        </div>
                      </td>

                      {/* Event & Ticket Tier */}
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[#111827] truncate max-w-xs">{att.eventName || 'Main Fest'}</div>
                        <div className="text-xs text-[#64748B] flex items-center gap-1.5 mt-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                          <span>{att.ticketType || 'Standard Entry'}</span>
                        </div>
                      </td>

                      {/* Ticket Code with Copy */}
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

                      {/* Order ID */}
                      <td className="py-3.5 px-4 font-mono text-xs text-[#64748B]">
                        {att.orderId || 'ORD-DIRECT'}
                      </td>

                      {/* Registered Date */}
                      <td className="py-3.5 px-4 text-xs text-[#64748B]">
                        {att.registrationDate || '2026-10-14'}
                      </td>

                      {/* Status */}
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

          {/* Table Footer Summary */}
          <div className="bg-[#F8FAFC] border-t border-[#E5EAF1] px-4 py-3 flex items-center justify-between text-xs text-[#64748B]">
            <div>
              Showing <span className="font-bold text-[#111827]">{filteredAttendees.length}</span> of{' '}
              <span className="font-bold text-[#111827]">{totalCount}</span> attendees
            </div>
            <div className="text-xs text-[#64748B]">
              All passes confirmed & issued
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
