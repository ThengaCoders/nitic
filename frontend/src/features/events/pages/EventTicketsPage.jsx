import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Ticket, 
  Plus, 
  Tag, 
  Users, 
  Edit3, 
  Trash2, 
  MoreVertical,
  Check,
  AlertCircle
} from 'lucide-react';
import { useFestEventQuery } from '../../../hooks/useOrganizerQueries';
import { formatCurrency } from '../../../utils/formatCurrency';
import StatusBadge from '../../../components/ui/StatusBadge';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';
import Dropdown from '../../../components/ui/Dropdown';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';

export default function EventTicketsPage() {
  const { festId, eventId } = useParams();
  const { data: event } = useFestEventQuery(festId, eventId);
  const [tickets, setTickets] = useState([]);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [deleteTicketTarget, setDeleteTicketTarget] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    price: 199,
    capacity: 100,
    type: 'Paid', // Paid or Free
    description: 'Standard access ticket',
    status: 'Active',
    maxPerOrder: 5,
  });

  const handleCreateTicket = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const normalizedPrice = formData.type === 'Free' ? 0 : Number(formData.price);
    const normalizedCapacity = Number(formData.capacity);

    if (editingTicket) {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === editingTicket.id
            ? { ...t, ...formData, price: normalizedPrice, capacity: normalizedCapacity }
            : t
        )
      );
      setEditingTicket(null);
    } else {
      setTickets((prev) => [
        ...prev,
        {
          id: `tkt-${Date.now()}`,
          eventId,
          ...formData,
          price: normalizedPrice,
          capacity: normalizedCapacity,
          sold: 0
        }
      ]);
    }

    setCreateModalOpen(false);
    setFormData({
      name: '',
      price: 199,
      capacity: 100,
      type: 'Paid',
      description: 'Standard access ticket',
      status: 'Active',
      maxPerOrder: 5,
    });
  };

  const handleOpenEdit = (ticket) => {
    setEditingTicket(ticket);
    setFormData({
      name: ticket.name,
      price: ticket.price,
      capacity: ticket.capacity,
      type: ticket.type || (ticket.price === 0 ? 'Free' : 'Paid'),
      description: ticket.description || '',
      status: ticket.status || 'Active',
      maxPerOrder: ticket.maxPerOrder || 5,
    });
    setCreateModalOpen(true);
  };

  const handleToggleStatus = (ticket) => {
    const nextStatus = ticket.status === 'Active' ? 'Inactive' : 'Active';
    setTickets((prev) =>
      prev.map((t) => (t.id === ticket.id ? { ...t, status: nextStatus } : t))
    );
  };

  const handleDeleteTicket = () => {
    if (!deleteTicketTarget) return;
    setTickets((prev) => prev.filter((t) => t.id !== deleteTicketTarget.id));
    setDeleteTicketTarget(null);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
              Ticket Tiers for {event?.name || 'Event'}
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-[#64748B] border border-slate-200">
              {tickets.length} {tickets.length === 1 ? 'tier' : 'tiers'}
            </span>
          </div>
          <p className="text-sm text-[#64748B] mt-1">
            Define registration pricing, early-bird limits, VIP passes, and participant quotas.
          </p>
        </div>

        <Button
          variant="primary"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => {
            setEditingTicket(null);
            setFormData({
              name: '',
              price: 199,
              capacity: 100,
              type: 'Paid',
              description: 'Standard access ticket',
              status: 'Active',
              maxPerOrder: 5,
            });
            setCreateModalOpen(true);
          }}
        >
          Add Ticket Tier
        </Button>
      </div>

      {/* Tickets List */}
      {tickets.length === 0 ? (
        <EmptyState
          title="No ticket tiers created"
          description="Create ticket tiers to start accepting registrations for this event."
          actionLabel="Create Ticket Tier"
          onAction={() => setCreateModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tickets.map((t) => (
            <div
              key={t.id}
              className="bg-white border border-[#E5EAF1] rounded-2xl p-5 hover:border-blue-300 hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#2563EB] bg-blue-50 px-2.5 py-0.5 rounded border border-blue-100">
                    {t.type || (t.price === 0 ? 'Free' : 'Paid')}
                  </span>
                  
                  <div className="flex items-center gap-1.5">
                    <StatusBadge status={t.status || 'Active'} size="xs" />
                    <Dropdown
                      items={[
                        {
                          label: 'Edit Ticket Tier',
                          icon: Edit3,
                          onClick: () => handleOpenEdit(t)
                        },
                        {
                          label: t.status === 'Active' ? 'Deactivate Ticket' : 'Activate Ticket',
                          icon: Tag,
                          onClick: () => handleToggleStatus(t)
                        },
                        { divider: true },
                        {
                          label: 'Delete Tier',
                          icon: Trash2,
                          danger: true,
                          onClick: () => setDeleteTicketTarget(t)
                        }
                      ]}
                    />
                  </div>
                </div>

                <h3 className="font-bold text-base text-[#111827]">{t.name}</h3>
                <p className="text-xs text-[#64748B] mt-1 line-clamp-2">
                  {t.description || 'Standard access ticket.'}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">Price</span>
                    <div className="text-lg font-extrabold text-[#111827]">
                      {t.price === 0 ? 'FREE' : formatCurrency(t.price)}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Sold / Capacity</span>
                    <div className="text-xs font-bold text-[#111827]">
                      {t.sold || 0} / {t.capacity}
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-[#2563EB] h-1.5 rounded-full"
                    style={{ width: `${Math.min(100, Math.round(((t.sold || 0) / (t.capacity || 1)) * 100))}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Ticket Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title={editingTicket ? 'Edit Ticket Tier' : 'Add Ticket Tier'}
        subtitle={`Configure ticket pricing and capacity for ${event?.name || 'this event'}.`}
      >
        <form onSubmit={handleCreateTicket} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">
              Ticket Tier Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Early Bird Pass, General Entry, VIP Access"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Type
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              >
                <option value="Paid">Paid</option>
                <option value="Free">Free</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Price (₹) {formData.type === 'Free' ? '(Free Pass)' : '*'}
              </label>
              <input
                type="number"
                disabled={formData.type === 'Free'}
                min="0"
                value={formData.type === 'Free' ? 0 : formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Total Capacity *
              </label>
              <input
                type="number"
                required
                min="1"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Max per Order
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={formData.maxPerOrder}
                onChange={(e) => setFormData({ ...formData, maxPerOrder: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="What perks or access are included with this pass?"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none resize-none"
            />
          </div>

          <div className="pt-3 border-t border-[#E5EAF1] flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingTicket ? 'Update Ticket' : 'Save Ticket Tier'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTicketTarget)}
        onClose={() => setDeleteTicketTarget(null)}
        onConfirm={handleDeleteTicket}
        title={`Delete Ticket Tier "${deleteTicketTarget?.name}"?`}
        message="Are you sure you want to delete this ticket tier? Existing orders will not be affected."
        confirmLabel="Yes, Delete Tier"
        danger
      />
    </div>
  );
}