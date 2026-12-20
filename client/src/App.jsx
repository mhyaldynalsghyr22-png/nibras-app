import './App.css'
import { useState, useEffect } from 'react'
const API = '/api'
function App() {
  const [products, setProducts] = useState([])
  const [customers, setCustomers] = useState([])
  const [sales, setSales] = useState([])
  const [name, setName] = useState(''); const [price, setPrice] = useState(''); const [qty, setQty] = useState('')
  const [cname, setCname] = useState(''); const [phone, setPhone] = useState(''); const [debt, setDebt] = useState('')
  const [search, setSearch] = useState('')
  const [sProduct, setSProduct] = useState(''); const [sCustomer, setSCustomer] = useState('0'); const [sQty, setSQty] = useState('1'); const [paid, setPaid] = useState(true)
  function load() {
    fetch(API + '/products').then(r => r.json()).then(setProducts)
    fetch(API + '/customers').then(r => r.json()).then(setCustomers)
    fetch(API + '/sales').then(r => r.json()).then(setSales)
  }
  useEffect(load, [])
  async function post(path, body) {
    const r = await fetch(API + path, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) })
    return r
  }
  async function addProduct() { if (!name) return; await post('/products', {id:0,name,price:Number(price),qty:Number(qty)}); setName(''); setPrice(''); setQty(''); load() }
  async function addCustomer() { if (!cname) return; await post('/customers', {id:0,name:cname,phone,debt:Number(debt||0)}); setCname(''); setPhone(''); setDebt(''); load() }
  async function addSale() {
    if (!sProduct) return
    const r = await post('/sales', {productId:Number(sProduct),customerId:Number(sCustomer),qty:Number(sQty),paid})
    if (!r.ok) { alert('الكمية غير متوفرة'); return }
    load()
  }
  async function payDebt(c) { const v = prompt('كم دفع ' + c.name + '؟'); if (!v) return; await post('/customers/' + c.id + '/pay', {amount:Number(v)}); load() }
  async function restock(p) { const v = prompt('كم زدت من ' + p.name + '؟'); if (!v) return; await post('/products/' + p.id + '/restock', {amount:Number(v)}); load() }
  async function editPrice(p) { const v = prompt('السعر الجديد لـ ' + p.name, p.price); if (!v) return; await post('/products/' + p.id + '/price', {amount:Number(v)}); load() }
  async function del(path, id) { await fetch(API + path + '/' + id, {method:'DELETE'}); load() }
  const total = products.reduce((s,p) => s + p.price * p.qty, 0)
  const totalDebt = customers.reduce((s,c) => s + c.debt, 0)
  const today = new Date().toISOString().slice(0,10)
  const totalToday = sales.filter(x => x.date.startsWith(today)).reduce((s,x) => s + x.total, 0)
  const totalSales = sales.reduce((s,x) => s + x.total, 0)
  const [unlocked, setUnlocked] = useState(sessionStorage.getItem('ok') === '1')
  function unlock() {
    const saved = localStorage.getItem('pass')
    if (!saved) { const v = prompt('أنشئ كلمة سر للتطبيق'); if (v) { localStorage.setItem('pass', v); sessionStorage.setItem('ok','1'); setUnlocked(true) } }
    else { const v = prompt('ادخل كلمة السر'); if (v === saved) { sessionStorage.setItem('ok','1'); setUnlocked(true) } else alert('كلمة السر غلط') }
  }
  if (!unlocked) return <div dir="rtl" style={{fontFamily:'sans-serif',padding:40,textAlign:'center'}}><h1>نبراس - إدارة المحل</h1><button onClick={unlock}>فتح التطبيق</button></div>
  return (
    <div dir="rtl" style={{fontFamily:'sans-serif',padding:20,maxWidth:600,margin:'auto'}}>
      <h1>نبراس - إدارة المحل</h1>
      <input placeholder="بحث عن منتج أو عميل" value={search} onChange={e=>setSearch(e.target.value)} style={{width:'90%'}} />
      <h2>فاتورة بيع جديدة</h2>
      <select value={sProduct} onChange={e=>setSProduct(e.target.value)}>
        <option value="">اختر المنتج</option>
        {products.map(p => <option key={p.id} value={p.id}>{p.name} - {p.price} (متوفر {p.qty})</option>)}
      </select>
      <select value={sCustomer} onChange={e=>setSCustomer(e.target.value)}>
        <option value="0">بدون عميل (نقدي)</option>
        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <input placeholder="الكمية" type="number" value={sQty} onChange={e=>setSQty(e.target.value)} />
      <label><input type="checkbox" checked={paid} onChange={e=>setPaid(e.target.checked)} /> دفع</label>
      <button onClick={addSale}>بيع</button>
      <h2>الفواتير</h2>
      {sales.map(s => (
        <div key={s.id} style={{border:'1px solid #ccc',borderRadius:8,padding:10,marginBottom:8}}>
          <b>{s.productName}</b> × {s.qty} - {s.customerName} - المجموع: {s.total} - {s.paid ? 'مدفوع' : 'دين'} - {s.date}
        </div>
      ))}
      <h3>مبيعات اليوم: {totalToday}</h3>
      <h3>مجموع المبيعات: {totalSales}</h3>
      <hr />
      <h2>المنتجات</h2>
      {products.filter(p => p.name.includes(search)).map(p => (
        <div key={p.id} style={{border:'1px solid #ccc',borderRadius:8,padding:10,marginBottom:8}}>
          <b>{p.name}</b> - السعر: {p.price} - الكمية: {p.qty} {p.qty <= 5 ? '⚠️ قرب يخلص' : ''}
          <button onClick={() => editPrice(p)}>تعديل السعر</button><button onClick={() => restock(p)}>زيادة</button><button onClick={() => del('/products', p.id)} style={{marginRight:10}}>حذف</button>
        </div>
      ))}
      <h3>مجموع قيمة المخزون: {total}</h3>
      <h2>إضافة منتج</h2>
      <input placeholder="اسم المنتج" value={name} onChange={e=>setName(e.target.value)} />
      <input placeholder="السعر" type="number" value={price} onChange={e=>setPrice(e.target.value)} />
      <input placeholder="الكمية" type="number" value={qty} onChange={e=>setQty(e.target.value)} />
      <button onClick={addProduct}>إضافة</button>
      <hr />
      <h2>العملاء</h2>
      {customers.filter(c => c.name.includes(search)).map(c => (
        <div key={c.id} style={{border:'1px solid #ccc',borderRadius:8,padding:10,marginBottom:8}}>
          <b>{c.name}</b> - التلفون: {c.phone} - الدين: {c.debt}
          <button onClick={() => payDebt(c)}>تسديد</button><button onClick={() => del('/customers', c.id)} style={{marginRight:10}}>حذف</button>
        </div>
      ))}
      <h3>مجموع الديون: {totalDebt}</h3>
      <h2>إضافة عميل</h2>
      <input placeholder="اسم العميل" value={cname} onChange={e=>setCname(e.target.value)} />
      <input placeholder="رقم التلفون" value={phone} onChange={e=>setPhone(e.target.value)} />
      <input placeholder="الدين" type="number" value={debt} onChange={e=>setDebt(e.target.value)} />
      <button onClick={addCustomer}>إضافة عميل</button>
    </div>
  )
}
export default App
