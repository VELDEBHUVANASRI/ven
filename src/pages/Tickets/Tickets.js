import React, { useState } from 'react';
import { FiSearch, FiFilter, FiPlus, FiCheck, FiClock, FiAlertCircle } from 'react-icons/fi';
import './Tickets.css';

const Tickets = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const [tickets] = useState([
    {
      id: 'TKT-001',
      title: 'Payment Issue - Wedding Event',
      description: 'Unable to process payment for wedding event',
      status: 'open',
      priority: 'high',
      vendor: 'Pink Palace Decor',
      date: '2024-03-15',
      avatar: '👰',
    },
    {
      id: 'TKT-002',
      title: 'Service Confirmation Delayed',
      description: 'Waiting for vendor confirmation on service details',
      status: 'pending',
      priority: 'medium',
      vendor: 'Dream Events',
      date: '2024-03-14',
      avatar: '🎉',
    },
    {
      id: 'TKT-003',
      title: 'Vendor Profile Update',
      description: 'Request to update vendor profile information',
      status: 'in-progress',
      priority: 'low',
      vendor: 'Golden Catering',
      date: '2024-03-13',
      avatar: '🍽️',
    },
    {
      id: 'TKT-004',
      title: 'Event Booking Cancellation',
      description: 'User requested cancellation with refund',
      status: 'resolved',
      priority: 'high',
      vendor: 'Sparkle Decorations',
      date: '2024-03-12',
      avatar: '✨',
    },
    {
      id: 'TKT-005',
      title: 'Service Rate Negotiation',
      description: 'Vendor wants to discuss service pricing',
      status: 'open',
      priority: 'low',
      vendor: 'Blue Events',
      date: '2024-03-11',
      avatar: '💙',
    },
    {
      id: 'TKT-006',
      title: 'User Account Access Issue',
      description: 'User unable to reset password',
      status: 'pending',
      priority: 'high',
      vendor: 'Premium Weddings',
      date: '2024-03-10',
      avatar: '💎',
    },
    {
      id: 'TKT-007',
      title: 'Event Date Change Request',
      description: 'Request to reschedule event to new date',
      status: 'in-progress',
      priority: 'medium',
      vendor: 'Festival Planners',
      date: '2024-03-09',
      avatar: '🎭',
    },
    {
      id: 'TKT-008',
      title: 'Invoice Discrepancy',
      description: 'Invoice amount does not match agreed price',
      status: 'resolved',
      priority: 'medium',
      vendor: 'Elite Services',
      date: '2024-03-08',
      avatar: '📋',
    },
  ]);

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.vendor.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || ticket.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'resolved':
        return <FiCheck size={16} />;
      case 'in-progress':
        return <FiClock size={16} />;
      case 'pending':
        return <FiAlertCircle size={16} />;
      default:
        return <FiAlertCircle size={16} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'resolved':
        return '#10b981';
      case 'open':
        return '#ef4444';
      case 'in-progress':
        return '#f59e0b';
      case 'pending':
        return '#3b82f6';
      default:
        return '#6b7280';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#ef4444';
      case 'medium':
        return '#f59e0b';
      case 'low':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  return (
    <div className="tickets-container">
      <div className="tickets-header">
        <div className="header-top">
          <h1 className="page-title">Support Tickets</h1>
          <button className="btn-create-ticket">
            <FiPlus size={18} />
            Create Ticket
          </button>
        </div>

        <div className="filter-section">
          <div className="search-box">
            <FiSearch size={18} />
            <input
              type="text"
              placeholder="Search by ID, title, or vendor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-buttons">
            <button
              className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
              onClick={() => setFilterStatus('all')}
            >
              All
            </button>
            <button
              className={`filter-btn ${filterStatus === 'open' ? 'active' : ''}`}
              onClick={() => setFilterStatus('open')}
            >
              Open
            </button>
            <button
              className={`filter-btn ${filterStatus === 'pending' ? 'active' : ''}`}
              onClick={() => setFilterStatus('pending')}
            >
              Pending
            </button>
            <button
              className={`filter-btn ${filterStatus === 'in-progress' ? 'active' : ''}`}
              onClick={() => setFilterStatus('in-progress')}
            >
              In Progress
            </button>
            <button
              className={`filter-btn ${filterStatus === 'resolved' ? 'active' : ''}`}
              onClick={() => setFilterStatus('resolved')}
            >
              Resolved
            </button>
          </div>
        </div>
      </div>

      <div className="tickets-list">
        {filteredTickets.length > 0 ? (
          filteredTickets.map((ticket) => (
            <div key={ticket.id} className="ticket-card">
              <div className="ticket-left">
                <div className="ticket-avatar">{ticket.avatar}</div>
                <div className="ticket-main">
                  <div className="ticket-title-row">
                    <h3 className="ticket-id">{ticket.id}</h3>
                    <p className="ticket-title">{ticket.title}</p>
                  </div>
                  <p className="ticket-description">{ticket.description}</p>
                  <p className="ticket-vendor">📌 {ticket.vendor}</p>
                </div>
              </div>

              <div className="ticket-right">
                <div className="ticket-status">
                  <div
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(ticket.status) }}
                  >
                    {getStatusIcon(ticket.status)}
                    <span>{ticket.status.replace('-', ' ')}</span>
                  </div>
                </div>

                <div className="ticket-priority">
                  <div
                    className="priority-badge"
                    style={{ backgroundColor: getPriorityColor(ticket.priority) }}
                  >
                    {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
                  </div>
                </div>

                <div className="ticket-date">
                  <p className="date-text">{ticket.date}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="no-tickets">
            <p>No tickets found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tickets;