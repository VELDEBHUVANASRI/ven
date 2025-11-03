import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiSearch } from 'react-icons/fi';
import './ActiveUsersPage.css';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000';

const ActiveUsersPage = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`${API_BASE_URL}/api/users/active`);

      if (!response.ok) {
        throw new Error('Failed to load users');
      }

      const result = await response.json();
      const data = Array.isArray(result.data) ? result.data : [];
      const mapped = data.map((user) => ({
        id: user.id || '',
        fullName: user.name || user.fullName || '',
        email: user.email || '',
        mobileNumber: user.mobile || user.mobileNumber || user.phone || '',
      }));
      setUsers(mapped);
    } catch (err) {
      setUsers([]);
      setError(err.message || 'Unable to fetch users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    const handleUserBlocked = () => {
      loadUsers();
    };

    window.addEventListener('user-blocked', handleUserBlocked);
    return () => {
      window.removeEventListener('user-blocked', handleUserBlocked);
    };
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      return users;
    }

    return users.filter((user) => {
      const name = user.fullName?.toLowerCase() || '';
      const email = user.email?.toLowerCase() || '';
      const mobile = user.mobileNumber?.toLowerCase() || '';
      return name.includes(keyword) || email.includes(keyword) || mobile.includes(keyword);
    });
  }, [search, users]);

  return (
    <div className="active-users-container">
      <div className="active-users-header">
        <button className="back-button" onClick={() => navigate('/user')}>
          <FiArrowLeft size={18} />
          Back to Users
        </button>
        <h1>Active Users</h1>
      </div>

      <div className="active-users-toolbar">
        <div className="search-field">
          <FiSearch size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by name, email, or mobile"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      <div className="table-card">
        <table className="active-users-table">
          <thead>
            <tr>
              <th>Full Name</th>
              <th>Email</th>
              <th>Mobile Number</th>
              <th className="details-column">Details</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={4} className="table-message">
                  Loading users...
                </td>
              </tr>
            )}
            {!loading && error && (
              <tr>
                <td colSpan={4} className="table-message error">
                  {error}
                </td>
              </tr>
            )}
            {!loading && !error && filteredUsers.length === 0 && (
              <tr>
                <td colSpan={4} className="table-message">
                  No active users found
                </td>
              </tr>
            )}
            {!loading && !error &&
              filteredUsers.map((user) => (
                <tr key={user.id || user.email}>
                  <td>{user.fullName || 'Unnamed User'}</td>
                  <td>{user.email || '—'}</td>
                  <td>{user.mobileNumber || '—'}</td>
                  <td className="details-column">
                    <button
                      className="details-button"
                      onClick={() => navigate(`/user/details/${user.id}`)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ActiveUsersPage;
