import React, { useState } from 'react';
import { subscriptionAPI } from '../services/api';
import { Plus, AlertCircle, CheckCircle } from 'lucide-react';

const CreateSubscription = ({ onSubscriptionCreated }) => {
  const [formData, setFormData] = useState({
    itemIds: [''],
    billingCycle: 'Monthly'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleItemChange = (index, value) => {
    const newItems = [...formData.itemIds];
    newItems[index] = value;
    setFormData({ ...formData, itemIds: newItems });
  };

  const addItemField = () => {
    setFormData({
      ...formData,
      itemIds: [...formData.itemIds, '']
    });
  };

  const removeItemField = (index) => {
    setFormData({
      ...formData,
      itemIds: formData.itemIds.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validate
    const validItems = formData.itemIds.filter(id => id.trim());
    if (validItems.length === 0) {
      setError('Please add at least one item ID');
      return;
    }

    // Check if all are valid MongoDB ObjectIds
    const isValidObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(id.trim());
    if (!validItems.every(isValidObjectId)) {
      setError('Invalid MongoDB ObjectId format');
      return;
    }

    try {
      setLoading(true);
      await subscriptionAPI.create({
        itemIds: validItems,
        billingCycle: formData.billingCycle
      });
      setSuccess('Subscription created successfully! ✓');
      setFormData({
        itemIds: [''],
        billingCycle: 'Monthly'
      });
      setTimeout(() => {
        setSuccess('');
        onSubscriptionCreated?.();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create subscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-subscription-card">
      <h3>➕ Create New Subscription</h3>

      {error && (
        <div className="error-alert">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {success && (
        <div className="success-alert">
          <CheckCircle size={20} />
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Billing Cycle</label>
          <select
            value={formData.billingCycle}
            onChange={(e) => setFormData({ ...formData, billingCycle: e.target.value })}
            className="form-input"
          >
            <option value="Weekly">Weekly (7 days)</option>
            <option value="Monthly">Monthly (30 days)</option>
            <option value="Quarterly">Quarterly (90 days)</option>
            <option value="Yearly">Yearly (365 days)</option>
          </select>
        </div>

        <div className="form-group">
          <label>Item IDs (MongoDB ObjectIds)</label>
          <div className="items-list">
            {formData.itemIds.map((itemId, index) => (
              <div key={index} className="item-input-group">
                <input
                  type="text"
                  value={itemId}
                  onChange={(e) => handleItemChange(index, e.target.value)}
                  placeholder="507f1f77bcf86cd799439011"
                  className="form-input"
                  disabled={loading}
                />
                {formData.itemIds.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItemField(index)}
                    className="btn-remove"
                    disabled={loading}
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addItemField}
            className="btn-add-item"
            disabled={loading}
          >
            <Plus size={18} /> Add Another Item
          </button>
        </div>

        <button 
          type="submit" 
          className="btn-primary btn-create"
          disabled={loading}
        >
          {loading ? 'Creating...' : 'Create Subscription'}
        </button>
      </form>

      <div className="sample-ids">
        <p><strong>Sample IDs for testing:</strong></p>
        <code>507f1f77bcf86cd799439011</code>
        <code>507f1f77bcf86cd799439012</code>
      </div>
    </div>
  );
};

export default CreateSubscription;