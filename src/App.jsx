import React, { useState, useEffect } from 'react';

const INITIAL_ITEMS = [
  {
    id: 'pizza-123',
    name: 'Pepperoni Pizza',
    owner: 'Alex',
    total: 100,
    remaining: 25,
    pending: 0,
    approvals: [],
  },
  {
    id: 'ketchup-1',
    name: 'Heinz Ketchup',
    owner: 'Jordan',
    total: 100,
    remaining: 80,
    pending: 0,
    approvals: [],
  },
  {
    id: 'ketchup-2',
    name: 'Heinz Ketchup',
    owner: 'Casey',
    total: 100,
    remaining: 100,
    pending: 0,
    approvals: [],
  },
];

function App() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [msg, setMsg] = useState(null);

  const notify = (text) => {
    setMsg(text);
    setTimeout(() => setMsg(null), 3000);
  };

  // Scenario 1: Concurrency Collision
  // In our local state, we use "remaining" vs "pending" 
  // to ensure we don't over-promise.
  const requestPortion = (itemId, amount) => {
    setItems(current => current.map(item => {
      if (item.id !== itemId) return item;

      const totalBooked = item.pending + amount;
      if (totalBooked > item.remaining) {
        notify(`LACK OF STOCK! Cannot approve ${amount}%. Only ${item.remaining - item.pending}% available.`);
        return item;
      }

      notify(`Request for ${amount}% submitted!`);
      return {
        ...item,
        pending: item.pending + amount,
        approvals: [...item.approvals, { 
          id: Math.random().toString(36).substr(2, 9),
          amount, 
          status: 'approved',
          createdAt: Date.now() 
        }]
      };
    }));
  };

  // Scenario 2: Spoilage Ghost / Stale Approvals
  const clearStale = (itemId) => {
     setItems(current => current.map(item => {
       if (item.id !== itemId) return item;
       // Logic: Consider approvals older than 60 seconds as "stale" for demo purposes
       const now = Date.now();
       const validApprovals = item.approvals.filter(a => (now - a.createdAt) < 60000);
       const removedAmount = item.approvals.length - validApprovals.length;
       
       if (removedAmount > 0) {
          const newPending = validApprovals.reduce((acc, curr) => acc + curr.amount, 0);
          notify(`Cleared stale approvals!`);
          return { ...item, approvals: validApprovals, pending: newPending };
       }
       return item;
     }));
  };

  // Scenario 4: Reality Desync / Correction
  const correctInventory = (itemId) => {
    setItems(current => current.map(item => {
      if (item.id !== itemId) return item;
      notify(`Inventory corrected to match reality (0% left).`);
      return { ...item, remaining: 0, pending: 0, approvals: [] };
    }));
  };

  const consume = (itemId, approvalId) => {
    setItems(current => current.map(item => {
      if (item.id !== itemId) return item;
      const approval = item.approvals.find(a => a.id === approvalId);
      if (!approval) return item;

      return {
        ...item,
        remaining: item.remaining - approval.amount,
        pending: item.pending - approval.amount,
        approvals: item.approvals.filter(a => a.id !== approvalId)
      };
    }));
  };

  return (
    <div className="container">
      <div className="header">
        <h1>FridgePolice <span className="badge">PROTOTYPE</span></h1>
        <p>Shared Fridge Law & Order</p>
      </div>

      <div className="scenario-panel">
        <h3>🛡️ System Defense Status</h3>
        <ul>
          <li><strong>Concurrency (S1):</strong> Atomic-style check prevents over-booking remaining portions.</li>
          <li><strong>Stale State (S2):</strong> Approvals expire to prevent indefinitely "locked" portions.</li>
          <li><strong>Identity (S3):</strong> Unique UUIDs used for items (see Ketchup example).</li>
          <li><strong>Reality Desync (S4):</strong> Manual correction override enabled.</li>
        </ul>
      </div>

      <div className="grid">
        {items.map(item => (
          <div key={item.id} className="card">
            <h3>{item.name}</h3>
            <div className="item-meta">
               Owner: <strong>{item.owner}</strong> | ID: <code>{item.id}</code>
            </div>
            
            <div>Stock: {item.remaining}%</div>
            <div className="progress-container">
              <div className="progress-bar" style={{ width: `${item.remaining}%` }}></div>
            </div>

            {item.pending > 0 && <p style={{ color: '#e11d48', fontSize: '0.8rem' }}>⚠️ {item.pending}% Reserved (Pending Consumption)</p>}

            <div className="controls">
              <button 
                className="primary" 
                onClick={() => requestPortion(item.id, 25)}
                disabled={item.remaining === 0}
              >
                Request 25%
              </button>
              <button onClick={() => clearStale(item.id)}>Clean Stale</button>
              <button className="danger" onClick={() => correctInventory(item.id)}>Food is Gone!</button>
            </div>

            {item.approvals.length > 0 && (
              <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '10px' }}>
                <h4>Approvals:</h4>
                {item.approvals.map(a => (
                  <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                    <span>{a.amount}% (Ready)</span>
                    <button onClick={() => consume(item.id, a.id)}>Eat it!</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {msg && <div className="notification">{msg}</div>}
    </div>
  );
}

export default App;
