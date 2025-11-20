import React, { useState, useEffect } from 'react';
import { subscriptionAPI } from '../services/api';
import { Trash2, Edit2, AlertCircle, Loader } from 'lucide-react';

const AdminPanel = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    fetchAllSubscriptions();
  }, [filter, page]);

  const fetchAllSubscriptions = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {
        page,
        limit: 10,
        ...(filter && { status: filter })
      };
      const response = await subscriptionAPI.getAll(params);
      setSubscriptions(response.data.data);
      setTotalPages(response.data.pagination.pages);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch subscriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this subscription?')) {
      try {
        await subscriptionAPI.delete(id);
        setSubscriptions(subscriptions.filter(s => s._id !== id));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete subscription');
      }
    }
  };

  const handleEditStart = (subscription) => {
    setEditingId(subscription._id);
    setEditData({
      rewardPoints: subscription.rewardPoints,
      billingCycle: subscription.billingCycle,
      status: subscription.status
    });
  };

  const handleEditSave = async (id) => {
    try {
      await subscriptionAPI.updateDetails(id, editData);
      fetchAllSubscriptions();
      setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update subscription');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return '#4CAF50';
      case 'Paused': return '#FF9800';
      case 'Cancelled': return '#f44336';
      default: return '#999';
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Loader size={40} className="spinner" />
        <p>Loading subscriptions...</p>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <h2>👨‍💼 Admin Panel - All Subscriptions</h2>

      <div className="admin-filters">
        <select 
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(1);
          }}
          className="form-input"
        >
          <option value="">All Status</option>
          <option value="Active">Active</option>
          <option value="Paused">Paused</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {error && (
        <div className="error-alert">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>User ID</th>
              <th>Items</th>
              <th>Status</th>
              <th>Billing</th>
              <th>Reward Points</th>
              <th>Next Billing</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.map((sub) => (
              <tr key={sub._id}>
                <td className="truncate">
                  <code>{sub.userId.slice(-8)}</code>
                </td>
                <td className="center">{sub.itemIds.length}</td>
                <td>
                  <span 
                    className="status-badge-small"
                    style={{ backgroundColor: getStatusColor(sub.status) }}
                  >
                    {sub.status}
                  </span>
                </td>
                <td>
                  {editingId === sub._id ? (
                    <select
                      value={editData.billingCycle}
                      onChange={(e) => setEditData({ ...editData, billingCycle: e.target.value })}
                      className="form-input-sm"
                    >
                      <option value="Weekly">Weekly</option>
                      <option value="Monthly">Monthly</option>
                      <option value="Quarterly">Quarterly</option>
                      <option value="Yearly">Yearly</option>
                    </select>
                  ) : (
                    sub.billingCycle
                  )}
                </td>
                <td>
                  {editingId === sub._id ? (
                    <input
                      type="number"
                      value={editData.rewardPoints}
                      onChange={(e) => setEditData({ ...editData, rewardPoints: parseInt(e.target.value) })}
                      className="form-input-sm"
                    />
                  ) : (
                    `⭐ ${sub.rewardPoints}`
                  )}
                </td>
                <td>{new Date(sub.nextBillingDate).toLocaleDateString()}</td>
                <td className="actions-cell">
                  {editingId === sub._id ? (
                    <>
                      <button
                        className="btn-save"
                        onClick={() => handleEditSave(sub._id)}
                      >
                        Save
                      </button>
                      <button
                        className="btn-cancel-edit"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="btn-edit"
                        onClick={() => handleEditStart(sub)}
                        title="Edit"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(sub._id)}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
          className="btn-pagination"
        >
          ← Previous
        </button>
        <span>Page {page} of {totalPages}</span>
        <button
          onClick={() => setPage(p => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          className="btn-pagination"
        >
          Next →
        </button>
      </div>
    </div>
  );
};

export default AdminPanel;