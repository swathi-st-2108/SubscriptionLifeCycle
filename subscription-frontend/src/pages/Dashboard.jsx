import React, { useState } from 'react';
import CreateSubscription from '../components/CreateSubscription';
import SubscriptionList from '../components/SubscriptionList';

const Dashboard = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSubscriptionCreated = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>📊 Subscription Dashboard</h1>
        <p>Manage your subscriptions easily</p>
      </div>

      <div className="dashboard-content">
        <CreateSubscription onSubscriptionCreated={handleSubscriptionCreated} />
        <SubscriptionList key={refreshKey} onRefresh={refreshKey} />
      </div>
    </div>
  );
};

export default Dashboard;