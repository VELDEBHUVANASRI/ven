import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdStore } from 'react-icons/md';
import { FiCheck, FiEye, FiX } from 'react-icons/fi';
import Toast from '../../components/Toast/Toast';
import VendorDetailsModal from '../../components/Modal/VendorDetailsModal';
import './VendorRequest.css';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000';

// For the Vendor Request page we show only Pending Requests as the main
// workflow here is to review incoming vendor requests. Accepted/Rejected
// vendors are accessible elsewhere — keep this page focused.
const TABS = [
  { key: 'pending', label: 'Pending Requests' },
];

const formatVendor = (vendor) => ({
  id: vendor.id || vendor._id || '',
  businessName: vendor.businessName || '',
  personName: vendor.personName || '',
  category: vendor.category || '',
  email: vendor.email || '',
  phone: vendor.phone || '',
  city: vendor.city || '',
  status: (vendor.status || '').toLowerCase(),
  rejectionReason: vendor.rejectionReason || '',
  panDocument: vendor.panDocument || null,
  registrationDocument: vendor.registrationDocument || null,
  gstDocument: vendor.gstDocument || null,
});

const tabEndpoint = {
  pending: '/api/vendors/pending',
  accepted: '/api/vendors/accepted',
  rejected: '/api/vendors/rejected',
};

const VendorRequest = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('pending');
  const [vendors, setVendors] = useState({ pending: [], accepted: [], rejected: [] });
  const [loading, setLoading] = useState({ pending: false, accepted: false, rejected: false });
  const [errors, setErrors] = useState({ pending: '', accepted: '', rejected: '' });
  const [toast, setToast] = useState(null);
  const [approveVendor, setApproveVendor] = useState(null);
  const [rejectVendor, setRejectVendor] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const showToast = useCallback((message, type) => {
    setToast({ message, type });
  }, []);

  const handleViewDetails = (vendor) => {
    // Navigate to the details page and pass vendor (or id) in state
    // The details page will fetch full vendor data from the vendors collection
    navigate('/vendor/request-details', { state: { vendor, vendorId: vendor.id || vendor._id } });
  };

  const handleApproveVendor = async (vendor) => {
    if (actionLoading) return;

    try {
      setActionLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/vendors/${vendor.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'accepted'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to approve vendor');
      }

      const result = await response.json();
      
      if (result.success) {
        // Update local state to reflect changes immediately
        setVendors(prevVendors => ({
          ...prevVendors,
          pending: prevVendors.pending.filter(v => v.id !== vendor.id),
          accepted: [...prevVendors.accepted, { ...vendor, status: 'accepted' }]
        }));

        showToast('Vendor approved successfully', 'success');
        setIsDetailsModalOpen(false);

        // Trigger a status update event
        window.dispatchEvent(
          new CustomEvent('vendor-status-updated', {
            detail: { vendorId: vendor.id, status: 'accepted' },
          })
        );

        // Refresh both tabs to ensure data consistency
        await Promise.all([
          fetchVendors('pending'),
          fetchVendors('accepted')
        ]);
      }
    } catch (error) {
      showToast(error.message || 'Failed to approve vendor', 'error');
    } finally {
      setActionLoading(false);
      setApproveVendor(null);
    }
  };

  const handleRejectVendor = async (vendor, reason) => {
    if (actionLoading) return;

    if (!reason?.trim()) {
      showToast('Rejection reason is required', 'error');
      return;
    }

    try {
      setActionLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/vendors/${vendor.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'rejected',
          rejectionReason: reason.trim()
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to reject vendor');
      }

      const result = await response.json();
      
      if (result.success) {
        // Update local state to reflect changes immediately
        setVendors(prevVendors => ({
          ...prevVendors,
          pending: prevVendors.pending.filter(v => v.id !== vendor.id),
          rejected: [...prevVendors.rejected, { ...vendor, status: 'rejected', rejectionReason: reason }]
        }));

        showToast('Vendor rejected successfully', 'success');
        setIsDetailsModalOpen(false);

        // Trigger a status update event
        window.dispatchEvent(
          new CustomEvent('vendor-status-updated', {
            detail: { vendorId: vendor.id, status: 'rejected' },
          })
        );

        // Refresh affected tabs
        await Promise.all([
          fetchVendors('pending'),
          fetchVendors('rejected')
        ]);
      }
    } catch (error) {
      showToast(error.message || 'Failed to reject vendor', 'error');
    } finally {
      setActionLoading(false);
      setRejectVendor(null);
      setRejectionReason('');
    }
  };

  const fetchVendors = useCallback(async (tab) => {
    const endpoint = tabEndpoint[tab];
    if (!endpoint) {
      return;
    }

    try {
      setLoading((prev) => ({ ...prev, [tab]: true }));
      setErrors((prev) => ({ ...prev, [tab]: '' }));
      const response = await fetch(`${API_BASE_URL}${endpoint}`);
      if (!response.ok) {
        throw new Error('Failed to load vendors');
      }
      const result = await response.json();
      const data = Array.isArray(result.data) ? result.data.map(formatVendor) : [];
      
      // Filter vendors based on their status
      const filteredData = data.filter(vendor => {
        switch(tab) {
          case 'pending':
            return vendor.status === 'pending';
          case 'accepted':
            return vendor.status === 'accepted';
          case 'rejected':
            return vendor.status === 'rejected';
          default:
            return true;
        }
      });

      setVendors((prev) => ({ ...prev, [tab]: filteredData }));

      if (tab === activeTab && filteredData.length && !selectedVendor) {
        setSelectedVendor(filteredData[0]);
      }
    } catch (error) {
      setErrors((prev) => ({ ...prev, [tab]: error.message || 'Failed to load vendors' }));
      setVendors((prev) => ({ ...prev, [tab]: [] }));
    } finally {
      setLoading((prev) => ({ ...prev, [tab]: false }));
    }
  }, [activeTab, selectedVendor]);

  useEffect(() => {
    TABS.forEach((tab) => {
      fetchVendors(tab.key);
    });
  }, [fetchVendors]);

  useEffect(() => {
    const handler = (event) => {
      if (!event?.detail?.status) {
        return;
      }
      const { status } = event.detail;
      if (status === 'accepted') {
        fetchVendors('accepted');
      }
      if (status === 'rejected') {
        fetchVendors('rejected');
      }
      if (status === 'pending') {
        fetchVendors('pending');
      }
    };

    window.addEventListener('vendor-status-updated', handler);
    return () => window.removeEventListener('vendor-status-updated', handler);
  }, [fetchVendors]);

  useEffect(() => {
    const list = vendors[activeTab];
    if (!list.length) {
      setSelectedVendor(null);
      return;
    }
    if (selectedVendor && list.some((item) => item.id === selectedVendor.id)) {
      return;
    }
    setSelectedVendor(list[0]);
  }, [vendors, activeTab, selectedVendor]);

  const activeVendors = useMemo(() => vendors[activeTab] || [], [vendors, activeTab]);
  const activeError = errors[activeTab];
  const activeLoading = loading[activeTab];

  const handleSelectVendor = (vendor) => {
    setSelectedVendor(vendor);
    setApproveVendor(null);
    setRejectVendor(null);
    setRejectionReason(vendor.rejectionReason || '');
  };

  const requestRefreshAll = useCallback(() => {
    fetchVendors('pending');
    fetchVendors('accepted');
    fetchVendors('rejected');
  }, [fetchVendors]);

  const confirmApprove = async () => {
    if (!approveVendor?.id) {
      return;
    }

    try {
      setActionLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/vendors/${approveVendor.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'accepted' }),
      });
      if (!response.ok) {
        throw new Error('Failed to approve vendor');
      }
      const result = await response.json();
      if (result.success) {
        showToast('Vendor approved successfully!', 'success');
        requestRefreshAll();
        window.dispatchEvent(
          new CustomEvent('vendor-status-updated', {
            detail: { vendorId: approveVendor.id, status: 'accepted' },
          })
        );
      }
    } catch (error) {
      showToast(error.message || 'Failed to approve vendor', 'error');
    } finally {
      setActionLoading(false);
      setApproveVendor(null);
    }
  };

  const handleRequestModification = async () => {
    if (!rejectVendor?.id) {
      return;
    }
    if (!rejectionReason.trim()) {
      showToast('Reason for rejection is required', 'error');
      return;
    }

    try {
      setActionLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/vendors/${rejectVendor.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rejectionReason: rejectionReason.trim() }),
      });
      if (!response.ok) {
        throw new Error('Failed to request modification');
      }
      const result = await response.json();
      if (result.success) {
        showToast("Modification request saved", 'success');
        requestRefreshAll();
        window.dispatchEvent(
          new CustomEvent('vendor-status-updated', {
            detail: { vendorId: rejectVendor.id, status: 'pending' },
          })
        );
      }
    } catch (error) {
      showToast(error.message || 'Failed to request modification', 'error');
    } finally {
      setActionLoading(false);
      setRejectVendor(null);
      setRejectionReason('');
    }
  };

  const confirmReject = async () => {
    if (!rejectVendor?.id) {
      return;
    }
    if (!rejectionReason.trim()) {
      showToast('Reason for rejection is required', 'error');
      return;
    }

    try {
      setActionLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/vendors/${rejectVendor.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected', rejectionReason: rejectionReason.trim() }),
      });
      if (!response.ok) {
        throw new Error('Failed to reject vendor');
      }
      const result = await response.json();
      if (result.success) {
        showToast('Vendor rejected successfully!', 'success');
        requestRefreshAll();
        window.dispatchEvent(
          new CustomEvent('vendor-status-updated', {
            detail: { vendorId: rejectVendor.id, status: 'rejected' },
          })
        );
      }
    } catch (error) {
      showToast(error.message || 'Failed to reject vendor', 'error');
    } finally {
      setActionLoading(false);
      setRejectVendor(null);
      setRejectionReason('');
    }
  };

  const closeRejectModal = () => {
    setRejectVendor(null);
    setRejectionReason('');
  };

  const renderTableHead = () => {
    if (activeTab === 'pending') {
      return (
        <tr>
          <th>Business Name</th>
          <th>Category</th>
          <th>Email</th>
          <th>Phone Number</th>
          <th>View Details</th>
          <th>Actions</th>
        </tr>
      );
    }
    return (
      <tr>
        <th>Business Name</th>
        <th>Category</th>
        <th>Email</th>
        <th>Phone Number</th>
        <th>View Details</th>
      </tr>
    );
  };

  const renderRow = (vendor, index) => {
    if (activeTab === 'pending') {
      return (
        <tr key={vendor.id} className={index % 2 === 0 ? 'even-row' : 'odd-row'}>
          <td>
            <div className="cell-primary">{vendor.businessName || '—'}</div>
            <div className="cell-secondary">{vendor.personName || '—'}{vendor.city ? ` • ${vendor.city}` : ''}</div>
          </td>
          <td>{vendor.category || '—'}</td>
          <td>{vendor.email || '—'}</td>
          <td>{vendor.phone || '—'}</td>
          <td>
            <button
              type="button"
              className="table-btn view-btn"
              onClick={() => handleViewDetails(vendor)}
            >
              <FiEye size={18} />
              View Details
            </button>
          </td>
          <td>
            <div className="action-group">
              <button
                type="button"
                className="icon-btn approve"
                onClick={() => setApproveVendor(vendor)}
                aria-label="Approve vendor"
              >
                <FiCheck size={18} />
              </button>
              <button
                type="button"
                className="icon-btn reject"
                onClick={() => setRejectVendor(vendor)}
                aria-label="Reject vendor"
              >
                <FiX size={18} />
              </button>
            </div>
          </td>
        </tr>
      );
    }

    return (
      <tr key={vendor.id} className={index % 2 === 0 ? 'even-row' : 'odd-row'}>
        <td>
          <div className="cell-primary">{vendor.businessName || '—'}</div>
          <div className="cell-secondary">{vendor.personName || '—'}{vendor.city ? ` • ${vendor.city}` : ''}</div>
        </td>
        <td>{vendor.category || '—'}</td>
        <td>{vendor.email || '—'}</td>
        <td>{vendor.phone || '—'}</td>
        <td>
          <button
            type="button"
            className="table-btn view-btn"
            onClick={() => handleViewDetails(vendor)}
          >
            <FiEye size={18} />
            View Details
          </button>
        </td>
      </tr>
    );
  };

  return (
    <div className="vendor-request-page">
      <div className="page-head">
        <div className="title-block">
          <div className="icon-wrapper">
            <MdStore size={28} />
          </div>
          <div>
            <h1>Vendor Management</h1>
            <p>Review pending requests and manage accepted or rejected vendors</p>
          </div>
        </div>
      </div>

      <VendorDetailsModal
        vendor={selectedVendor}
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        onApprove={() => handleApproveVendor(selectedVendor)}
        onReject={(reason) => handleRejectVendor(selectedVendor, reason)}
      />

      <div className="tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`tab-btn ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => {
              setActiveTab(tab.key);
              if (!vendors[tab.key].length && !loading[tab.key]) {
                fetchVendors(tab.key);
              }
            }}
          >
            {tab.label}
            <span className="tab-count">{vendors[tab.key].length}</span>
          </button>
        ))}
      </div>

      <div className="table-card">
        <div className="table-header">
          <h2>{TABS.find((tab) => tab.key === activeTab)?.label}</h2>
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="button" className="create-btn" onClick={() => navigate('/vendor/create')}>
              + Create Vendor
            </button>
            <button type="button" className="refresh-btn" onClick={() => fetchVendors(activeTab)} disabled={activeLoading}>
              Refresh
            </button>
          </div>
        </div>

        {activeLoading ? (
          <div className="table-state">Loading...</div>
        ) : activeError ? (
          <div className="table-state error">{activeError}</div>
        ) : activeVendors.length === 0 ? (
          <div className="table-state empty">No vendors to display</div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>{renderTableHead()}</thead>
              <tbody>{activeVendors.map((vendor, index) => renderRow(vendor, index))}</tbody>
            </table>
          </div>
        )}
      </div>

      {approveVendor && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h3>Approve Vendor Request</h3>
            <p>Are you sure you want to approve this Vendor's Request?</p>
            <div className="modal-actions">
              <button type="button" className="modal-btn secondary" onClick={() => setApproveVendor(null)} disabled={actionLoading}>
                Cancel
              </button>
              <button type="button" className="modal-btn primary" onClick={confirmApprove} disabled={actionLoading}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {rejectVendor && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h3>Reject Vendor Request</h3>
            <label htmlFor="rejectionReason">
              Reason for Rejection <span className="required">*</span>
            </label>
            <textarea
              id="rejectionReason"
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              placeholder="Enter reason for rejection"
            />
            <div className="modal-actions">
              <button type="button" className="modal-btn secondary" onClick={closeRejectModal} disabled={actionLoading}>
                Cancel
              </button>
              <button type="button" className="modal-btn warning" onClick={handleRequestModification} disabled={actionLoading}>
                Request Modification
              </button>
              <button type="button" className="modal-btn danger" onClick={confirmReject} disabled={actionLoading}>
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default VendorRequest;
