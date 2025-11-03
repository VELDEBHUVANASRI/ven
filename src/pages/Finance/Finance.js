import React, { useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import { MdPeople, MdAttachMoney } from 'react-icons/md';
import './Finance.css';

const Finance = () => {
  const [filterValue, setFilterValue] = useState('');

  // Mock vendor subscription data
  const vendorSubscriptions = [
    {
      id: 1,
      clientName: 'Blue Events Pvt Ltd',
      subscriptionDate: '10-Aug-2024',
      expiryDate: '10-Aug-2025',
    },
    {
      id: 2,
      clientName: 'Galaxy Caterers',
      subscriptionDate: '02-Jul-2024',
      expiryDate: '02-Jul-2025',
    },
    {
      id: 3,
      clientName: 'Spark Photography',
      subscriptionDate: '15-May-2024',
      expiryDate: '15-May-2025',
    },
    {
      id: 4,
      clientName: 'Royal Decorators',
      subscriptionDate: '20-Jun-2024',
      expiryDate: '20-Jun-2025',
    },
    {
      id: 5,
      clientName: 'Melody Music & Entertainment',
      subscriptionDate: '08-Sep-2024',
      expiryDate: '08-Sep-2025',
    },
    {
      id: 6,
      clientName: 'Flavour Palace Catering',
      subscriptionDate: '12-Apr-2024',
      expiryDate: '12-Apr-2025',
    },
    {
      id: 7,
      clientName: 'Elegant Venues Ltd',
      subscriptionDate: '25-Mar-2024',
      expiryDate: '25-Mar-2025',
    },
    {
      id: 8,
      clientName: 'Premium Florists',
      subscriptionDate: '18-Jul-2024',
      expiryDate: '18-Jul-2025',
    },
  ];

  // Filter data based on search input
  const filteredData = vendorSubscriptions.filter((vendor) =>
    vendor.clientName.toLowerCase().includes(filterValue.toLowerCase())
  );

  return (
    <div className="finance-container">
      {/* Page Title */}
      <h1 className="page-title">Finance Management</h1>

      {/* Overview Cards Section */}
      <div className="overview-cards">
        <div className="overview-card">
          <div className="card-icon">
            <MdPeople size={32} />
          </div>
          <div className="card-content">
            <p className="card-title">Total Subscribers</p>
            <p className="card-count">125</p>
          </div>
        </div>

        <div className="overview-card">
          <div className="card-icon">
            <MdAttachMoney size={32} />
          </div>
          <div className="card-content">
            <p className="card-title">Active Plans</p>
            <p className="card-count">42</p>
          </div>
        </div>

        <div className="overview-card">
          <div className="card-icon">
            <MdAttachMoney size={32} />
          </div>
          <div className="card-content">
            <p className="card-title">Pending Payments</p>
            <p className="card-count">18</p>
          </div>
        </div>
      </div>

      {/* Standard Plan Card Section */}
      <div className="standard-plan-card">
        <div className="plan-header">
          <h3>Standard Plan</h3>
        </div>
        <div className="plan-details">
          <div className="plan-item">
            <div className="plan-icon">
              <MdPeople size={24} />
            </div>
            <div className="plan-info">
              <p className="plan-label">Count</p>
              <p className="plan-value">78 vendors</p>
            </div>
          </div>
          <div className="plan-item">
            <div className="plan-icon">
              <MdAttachMoney size={24} />
            </div>
            <div className="plan-info">
              <p className="plan-label">Revenue</p>
              <p className="plan-value">₹2,45,000</p>
            </div>
          </div>
        </div>
      </div>

      {/* Vendor Subscription Details Table Section */}
      <div className="subscription-table-section">
        <div className="table-header">
          <h3>Vendor Subscription Details</h3>
          <div className="filter-container">
            <FiSearch className="filter-icon" size={18} />
            <input
              type="text"
              placeholder="Search client name…"
              value={filterValue}
              onChange={(e) => setFilterValue(e.target.value)}
              className="filter-input"
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table className="subscription-table">
            <thead>
              <tr>
                <th>Client Name</th>
                <th>Subscription Date</th>
                <th>Expiry Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((vendor, index) => (
                  <tr key={vendor.id} className={index % 2 === 0 ? 'even' : 'odd'}>
                    <td>{vendor.clientName}</td>
                    <td>{vendor.subscriptionDate}</td>
                    <td>{vendor.expiryDate}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="no-data">
                    No vendors found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Finance;