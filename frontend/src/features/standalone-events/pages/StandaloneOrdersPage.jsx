import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Download, Eye, Check } from 'lucide-react';
import {
  useStandaloneEventOrdersQuery,
  useStandaloneEventQuery
} from '../../../hooks/useOrganizerQueries';
import { downloadCsv } from '../../../utils/csvExport';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDateTime } from '../../../utils/formatDate';
import StatusBadge from '../../../components/ui/StatusBadge';
import SearchInput from '../../../components/ui/SearchInput';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';
import EmptyState from '../../../components/ui/EmptyState';

export default function StandaloneOrdersPage() {
  const { eventId } = useParams();
  const { data: event } = useStandaloneEventQuery(eventId);
  const { data: orders = [], isLoading } = useStandaloneEventOrdersQuery(eventId);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [exportNotice, setExportNotice] = useState(false);

  const filteredOrders = orders.filter((o) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      o.id.toLowerCase().includes(q) ||
      o.buyerName.toLowerCase().includes(q) ||
      o.buyerEmail.toLowerCase().includes(q);

    const matchesStatus =
      statusFilter === 'ALL' || o.paymentStatus.toUpperCase() === statusFilter.toUpperCase();

    return matchesSearch && matchesStatus;
  });

  const handleExportCsv = () => {
    if (orders.length === 0) return;
    downloadCsv(
      `${event?.name || 'standalone'}-orders-${new Date().toISOString().split('T')[0]}.csv`,
      ['Order ID', 'Buyer Name', 'Buyer Email', 'Amount', 'Status', 'Method', 'Date'],
      orders.map((o) => [
        o.id,
        o.buyerName,
        o.buyerEmail,
        o.amount,
        o.paymentStatus,
        o.paymentMethod,
        o.createdAt
      ])
    );
    setExportNotice(true);
    setTimeout(() => setExportNotice(false), 3000);
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
              Orders for {event?.name || 'Standalone Event'}
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-[#64748B] border border-slate-200">
              {orders.length} {orders.length === 1 ? 'order' : 'orders'}
            </span>
          </div>
          <p className="text-sm text-[#64748B] mt-1">
            Financial transactions and bookings for this independent event.
          </p>
        </div>

        <Button
          variant="secondary"
          icon={<Download className="w-4 h-4" />}
          onClick={handleExportCsv}
          disabled={orders.length === 0}
        >
          Export Orders CSV
        </Button>
      </div>

      {exportNotice && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>Exported CSV report for {orders.length} transactions.</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Order ID, Buyer Name, or Email..."
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { label: 'All', value: 'ALL' },
            { label: 'Paid', value: 'PAID' },
            { label: 'Pending', value: 'PENDING' },
            { label: 'Refunded', value: 'REFUNDED' }
          ].map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setStatusFilter(s.value)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === s.value
                  ? 'bg-[#163B78] text-white border-[#163B78] shadow-xs'
                  : 'bg-white text-[#64748B] border-[#E5EAF1] hover:bg-slate-50'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="p-8 bg-white border border-[#E5EAF1] rounded-2xl text-center text-xs text-[#64748B]">
          Loading orders...
        </div>
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description={
            searchQuery
              ? 'No orders match your filter.'
              : 'Transactions for this standalone event will appear here.'
          }
        />
      ) : (
        <div className="bg-white border border-[#E5EAF1] rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] border-b border-[#E5EAF1] text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Tickets</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF1]">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs font-bold text-[#111827]">
                      {order.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#111827]">{order.buyerName}</div>
                      <div className="text-xs text-[#64748B]">{order.buyerEmail}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-[#111827]">
                      {order.ticketQuantity}x {order.ticketType || 'Pass'}
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-[#111827]">
                      {formatCurrency(order.amount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#64748B] whitespace-nowrap">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#2563EB] hover:bg-blue-50 transition-colors cursor-pointer"
                        title="View Order Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedOrder && (
        <Modal
          isOpen={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
          title={`Order #${selectedOrder.id.slice(0, 8).toUpperCase()}`}
          subtitle={`Placed on ${formatDateTime(selectedOrder.createdAt)}`}
        >
          <div className="space-y-4 text-left">
            <div className="p-3.5 bg-slate-50 border border-slate-200/70 rounded-xl space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#64748B]">Payment Status:</span>
                <StatusBadge status={selectedOrder.paymentStatus} />
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#64748B]">Total Amount:</span>
                <span className="font-bold text-sm text-[#111827]">
                  {formatCurrency(selectedOrder.amount)}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#64748B]">Payment Method:</span>
                <span className="font-medium text-[#111827]">
                  {selectedOrder.paymentMethod || 'Online Payment'}
                </span>
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <div className="font-bold text-[10px] uppercase text-slate-400">Buyer Contact</div>
              <div className="font-semibold text-sm text-[#111827]">{selectedOrder.buyerName}</div>
              <div className="text-[#64748B]">{selectedOrder.buyerEmail}</div>
            </div>

            <div className="pt-3 border-t border-[#E5EAF1] flex justify-end">
              <Button variant="secondary" onClick={() => setSelectedOrder(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
