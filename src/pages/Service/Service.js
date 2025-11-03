import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiSearch } from 'react-icons/fi';
import { MdCheckCircle, MdCancel } from 'react-icons/md';
import './Service.css';

const Service = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('pending');
  const [typeFilter, setTypeFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');

  // Mock data
  const mockServices = {
    pending: [
      {
        id: 1,
        type: 'Catering',
        subcategory: 'Vegetarian',
        name: 'Delicious Catering Co.',
        city: 'Mumbai',
      },
      {
        id: 2,
        type: 'Photography',
        subcategory: 'Indoor',
        name: 'Frame Perfect Studios',
        city: 'Delhi',
      },
      {
        id: 3,
        type: 'Decoration',
        subcategory: 'Outdoor',
        name: 'Dream Decor Events',
        city: 'Bangalore',
      },
    ],
    accepted: [
      {
        id: 4,
        type: 'Music',
        subcategory: 'DJ Services',
        name: 'Beat Master DJ',
        city: 'Mumbai',
      },
      {
        id: 5,
        type: 'Venue',
        subcategory: 'Banquet Hall',
        name: 'Grand Ballroom',
        city: 'Delhi',
      },
    ],
    rejected: [
      {
        id: 6,
        type: 'Videography',
        subcategory: 'Professional',
        name: 'Cinema Pro Films',
        city: 'Bangalore',
      },
    ],
  };

  const serviceTypes = [
    'Catering',
    'Decoration',
    'Photography',
    'Music',
    'Videography',
    'Beauty Parlour',
    'Venue',
  ];

  const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Hyderabad'];

  const currentServices = mockServices[activeTab];

  const filteredServices = currentServices.filter((service) => {
    const matchType = !typeFilter || service.type === typeFilter;
    const matchCity = !cityFilter || service.city === cityFilter;
    return matchType && matchCity;
  });

  const handleApprove = (serviceId) => {
    alert(`Service ${serviceId} approved!`);
  };

  const handleReject = (serviceId) => {
    const reason = prompt('Enter reason for rejection:');
    if (reason) {
      alert(`Service ${serviceId} rejected with reason: ${reason}`);
    }
  };

  const handleViewDetails = (serviceId) => {
    if (activeTab === 'pending') {
      navigate(`/vendor/service/pending-details/${serviceId}`, {
        state: { service: currentServices.find((s) => s.id === serviceId) },
      });
    } else if (activeTab === 'accepted') {
      navigate(`/vendor/service/accepted-details/${serviceId}`, {
        state: { service: currentServices.find((s) => s.id === serviceId) },
      });
    } else if (activeTab === 'rejected') {
      navigate(`/vendor/service/rejected-details/${serviceId}`, {
        state: { service: currentServices.find((s) => s.id === serviceId) },
      });
    }
  };

  return (
    <div className="service-container">
      <div className="service-header">
        <h1 className="service-title">Services</h1>
        <button
          className="create-service-btn"
          onClick={() => navigate('/vendor/service/create')}
        >
          <FiPlus size={20} />
          Create Service
        </button>
      </div>

      {/* Filters Section */}
      <div className="service-filters">
        <div className="filter-group">
          <label htmlFor="type-filter">Type</label>
          <select
            id="type-filter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Types</option>
            {serviceTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="city-filter">City</label>
          <select
            id="city-filter"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        <button
          className="reset-filters-btn"
          onClick={() => {
            setTypeFilter('');
            setCityFilter('');
          }}
        >
          Reset Filters
        </button>
      </div>

      {/* Tabs Section */}
      <div className="service-tabs">
        <button
          className={`tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
          onClick={() => setActiveTab('pending')}
        >
          Pending Services ({mockServices.pending.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'accepted' ? 'active' : ''}`}
          onClick={() => setActiveTab('accepted')}
        >
          Accepted Services ({mockServices.accepted.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'rejected' ? 'active' : ''}`}
          onClick={() => setActiveTab('rejected')}
        >
          Rejected Services ({mockServices.rejected.length})
        </button>
      </div>

      {/* Table Section */}
      <div className="service-table-wrapper">
        <table className="service-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Subcategory</th>
              <th>Name</th>
              <th>City</th>
              <th>Details</th>
              {activeTab === 'pending' && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {filteredServices.length > 0 ? (
              filteredServices.map((service) => (
                <tr key={service.id}>
                  <td>{service.type}</td>
                  <td>{service.subcategory}</td>
                  <td>{service.name}</td>
                  <td>{service.city}</td>
                  <td>
                    <button
                      className="details-btn"
                      onClick={() => handleViewDetails(service.id)}
                    >
                      View Details
                    </button>
                  </td>
                  {activeTab === 'pending' && (
                    <td className="action-cell">
                      <button
                        className="action-btn approve-btn"
                        onClick={() => handleApprove(service.id)}
                        title="Approve"
                      >
                        <MdCheckCircle size={20} />
                      </button>
                      <button
                        className="action-btn reject-btn"
                        onClick={() => handleReject(service.id)}
                        title="Reject"
                      >
                        <MdCancel size={20} />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={activeTab === 'pending' ? 6 : 5} className="no-data">
                  No services found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Service;