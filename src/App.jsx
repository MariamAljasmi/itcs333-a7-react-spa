import { useEffect, useState } from 'react';

function ItemList({ items, onSelect }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <button type="button" onClick={() => onSelect(item)}>
            {item.name}
          </button>
        </li>
      ))}
    </ul>
  );
}

function ItemDetail({ item }) {
  if (!item) return null;

  return (
    <div>
      <h2>{item.name}</h2>
      <p>ID: {item.id}</p>
      {item.price !== undefined && <p>price: {item.price}</p>}
      {item.stock !== undefined && <p>stock: {item.stock}</p>}
      {item.description !== undefined && <p>{item.description}</p>}
    </div>
  );
}

function AddItemForm({ onAdd }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Name is required.');
      return;
    }
    setError('');
    await onAdd({ name: trimmed });
    setName('');
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="name">Name</label>
      <input
        id="name"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button type="submit">Add</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadItems() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/items');
      if (!res.ok) throw new Error('Failed to load items');
      const data = await res.json();
      setItems(Array.isArray(data) ? data : data.items ?? data.data ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

async function handleAdd(payload) {
    const res = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to add item');
    const created = await res.json().catch(() => null);
    const createdItem = created?.data ?? created?.item ?? created;

    try {
      const listRes = await fetch('/api/items');
      if (listRes.ok) {
        const data = await listRes.json();
        const nextItems = Array.isArray(data) ? data : data.items ?? data.data ?? [];
        if (createdItem?.name && !nextItems.some((i) => i.name === createdItem.name)) {
          setItems([...nextItems, createdItem]);
          return;
        }
        setItems(nextItems);
        return;
      }
    } catch {
    }

    if (createdItem?.name) {
      setItems((prev) => [...prev, { id: createdItem.id ?? Date.now(), ...createdItem }]);
    }
  }

  return (
    <div>
      <h1>Items</h1>
      <AddItemForm onAdd={handleAdd} />
      {loading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && <ItemList items={items} onSelect={setSelectedItem} />}
      <ItemDetail item={selectedItem} />
    </div>
  );
}