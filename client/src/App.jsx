import { useState } from 'react'

function App() {
  const [products, setProducts] = useState([
    { id: 1, name: 'سكر', price: 500, qty: 20 },
    { id: 2, name: 'أرز', price: 1200, qty: 15 },
    { id: 3, name: 'زيت', price: 2000, qty: 8 },
  ])
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [qty, setQty] = useState('')

  function addProduct() {
    if (!name || !price || !qty) return
    setProducts([...products, { id: Date.now(), name, price: Number(price), qty: Number(qty) }])
    setName(''); setPrice(''); setQty('')
  }

  return (
    <div dir="rtl" style={{ fontFamily: 'sans-serif', padding: 20, maxWidth: 600, margin: 'auto' }}>
      <h1>نبراس - إدارة المحل</h1>
      <h2>المنتجات</h2>
      {products.map(p => (
        <div key={p.id} style={{ border: '1px solid #ccc', borderRadius: 8, padding: 10, marginBottom: 8 }}>
          <b>{p.name}</b> - السعر: {p.price} - الكمية: {p.qty}
        </div>
      ))}
      <h2>إضافة منتج</h2>
      <input placeholder="اسم المنتج" value={name} onChange={e => setName(e.target.value)} />
      <input placeholder="السعر" type="number" value={price} onChange={e => setPrice(e.target.value)} />
      <input placeholder="الكمية" type="number" value={qty} onChange={e => setQty(e.target.value)} />
      <button onClick={addProduct}>إضافة</button>
    </div>
  )
}

export default App
