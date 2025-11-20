import React, { useState, useEffect } from 'react';
import { subscriptionAPI } from '../services/api';
import { Pause, Play, Trash2, RotateCcw, AlertCircle, Loader } from 'lucide-react';

const SubscriptionList = ({ onRefresh }) => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    fetchSubscriptions();
  }, [filter, onRefresh]);

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      setError('');
      const params = filter ? { status: filter } : {};
      const response = await subscriptionAPI.getMy(params);
      setSubscriptions(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch subscriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      setUpdating(id);
      await subscriptionAPI.update(id, { action });
      fetchSubscriptions();
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${action} subscription`);
    } finally {
      setUpdating(null);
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
    <div className="subscriptions-container">
      <div className="filter-section">
        <h3>My Subscriptions</h3>
        <div className="filter-buttons">
          <button 
            className={`filter-btn ${!filter ? 'active' : ''}`}
            onClick={() => setFilter('')}
          >
            All
          </button>
          <button 
            className={`filter-btn ${filter === 'Active' ? 'active' : ''}`}
            onClick={() => setFilter('Active')}
          >
            Active
          </button>
          <button 
            className={`filter-btn ${filter === 'Paused' ? 'active' : ''}`}
            onClick={() => setFilter('Paused')}
          >
            Paused
          </button>
          <button 
            className={`filter-btn ${filter === 'Cancelled' ? 'active' : ''}`}
            onClick={() => setFilter('Cancelled')}
          >
            Cancelled
          </button>
        </div>
      </div>

      {error && (
        <div className="error-alert">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {subscriptions.length === 0 ? (
        <div className="empty-state">
          <p>No subscriptions found</p>
        </div>
      ) : (
        <div className="subscriptions-grid">
          {subscriptions.map((sub) => (
            <div key={sub._id} className="subscription-card">
              <div className="card-header">
                <div>
                  <h4>Subscription ID</h4>
                  <p className="sub-id">{sub._id.slice(-8)}</p>
                </div>
                <div 
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(sub.status) }}
                >
                  {sub.status}
                </div>
              </div>

              <div className="card-body">
                <div className="info-row">
                  <span className="label">Billing Cycle:</span>
                  <span className="value">{sub.billingCycle}</span>
                </div>
                <div className="info-row">
                  <span className="label">Items:</span>
                  <span className="value">{sub.itemIds.length} items</span>
                </div>
                <div className="info-row">
                  <span className="label">Reward Points:</span>
                  <span className="value points">⭐ {sub.rewardPoints}</span>
                </div>
                <div className="info-row">
                  <span className="label">Next Billing:</span>
                  <span className="value">
                    {new Date(sub.nextBillingDate).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="card-actions">
                {sub.status === 'Active' && (
                  <button
                    className="btn-pause"
                    onClick={() => handleAction(sub._id, 'pause')}
                    disabled={updating === sub._id}
                  >
                    <Pause size={16} /> Pause
                  </button>
                )}
                {sub.status === 'Paused' && (
                  <button
                    className="btn-resume"
                    onClick={() => handleAction(sub._id, 'resume')}
                    disabled={updating === sub._id}
                  >
                    <Play size={16} /> Resume
                  </button>
                )}
                {sub.status !== 'Cancelled' && (
                  <button
                    className="btn-cancel"
                    onClick={() => handleAction(sub._id, 'cancel')}
                    disabled={updating === sub._id}
                  >
                    <Trash2 size={16} /> Cancel
                  </button>
                )}
                {sub.status === 'Cancelled' && (
                  <button
                    className="btn-renew"
                    onClick={() => handleAction(sub._id, 'renew')}
                    disabled={updating === sub._id}
                  >
                    <RotateCcw size={16} /> Renew
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SubscriptionList;