import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import dbConnect from '@/lib/db';
import { withCORS } from '@/lib/cors';

const TicketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, trim: true },
    vendorId: { type: String, trim: true },
    title: { type: String, trim: true },
    description: { type: String, trim: true },
    priority: { type: String, trim: true, lowercase: true, default: 'low' },
    attachment: {
      name: { type: String, trim: true },
      url: { type: String, trim: true },
      data: { type: String },
    },
    status: { type: String, trim: true, lowercase: true, default: 'open' },
  },
  { collection: 'tickets', timestamps: true }
);

const Ticket = mongoose.models.Ticket || mongoose.model('Ticket', TicketSchema);

export const GET = withCORS(async () => {
  await dbConnect();

  const tickets = await Ticket.find({}).sort({ createdAt: -1 }).lean();

  const data = tickets.map((ticket) => ({
    id: ticket._id.toString(),
    ticketId: ticket.ticketId || '',
    vendorId: ticket.vendorId || '',
    title: ticket.title || '',
    priority: ticket.priority || 'low',
    attachment: ticket.attachment?.name || '',
    attachmentUrl: ticket.attachment?.url || '',
    attachmentData: ticket.attachment?.data || '',
    status: ticket.status === 'closed' ? 'closed' : 'open',
  }));

  return NextResponse.json({ success: true, data }, { status: 200 });
});