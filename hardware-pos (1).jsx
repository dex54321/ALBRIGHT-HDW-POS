import { useState, useEffect } from "react";

const initialStock = [
  { id: 1, name: "Hammer", category: "Tools", price: 1690, stock: 45, sku: "TL-001", low: 10 },
  { id: 2, name: "Screwdriver Set", category: "Tools", price: 3249, stock: 30, sku: "TL-002", low: 8 },
  { id: 3, name: "Drill Bits (10pc)", category: "Tools", price: 2405, stock: 6, sku: "TL-003", low: 10 },
  { id: 4, name: "PVC Pipe 1m", category: "Plumbing", price: 618, stock: 80, sku: "PL-001", low: 20 },
  { id: 5, name: "Copper Fittings", category: "Plumbing", price: 1066, stock: 3, sku: "PL-002", low: 15 },
  { id: 6, name: "Wood Screws (100pc)", category: "Fasteners", price: 909, stock: 120, sku: "FA-001", low: 30 },
  { id: 7, name: "Nails (500g)", category: "Fasteners", price: 714, stock: 55, sku: "FA-002", low: 20 },
  { id: 8, name: "Paint Brush Set", category: "Painting", price: 1950, stock: 22, sku: "PA-001", low: 10 },
  { id: 9, name: "Sandpaper Pack", category: "Painting", price: 1039, stock: 40, sku: "PA-002", low: 15 },
  { id: 10, name: "Safety Gloves", category: "Safety", price: 1299, stock: 18, sku: "SF-001", low: 10 },
  { id: 11, name: "Safety Goggles", category: "Safety", price: 1495, stock: 14, sku: "SF-002", low: 8 },
  { id: 12, name: "Extension Cord 5m", category: "Electrical", price: 2860, stock: 9, sku: "EL-001", low: 5 },
];

const categories = ["All", "Tools", "Plumbing", "Fasteners", "Painting", "Safety", "Electrical"];

export default function HardwarePOS() {
  const [view, setView] = useState("pos"); // pos | inventory | history
  const [stock, setStock] = useState(initialStock);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [sales, setSales] = useState([]);
  const [checkoutMsg, setCheckoutMsg] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [addItem, setAddItem] = useState(false);
  const [newItem, setNewItem] = useState({ name: "", category: "Tools", price: "", stock: "", sku: "", low: "" });

  const filtered = stock.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = catFilter === "All" || item.category === catFilter;
    return matchSearch && matchCat;
  });

  const lowStockItems = stock.filter(i => i.stock <= i.low);
  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  function addToCart(item) {
    if (item.stock === 0) return;
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id);
      if (existing) {
        if (existing.qty >= item.stock) return prev;
        return prev.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      }
      return [...prev, { ...item, qty: 1 }];
    });
  }

  function removeFromCart(id) {
    setCart(prev => prev.filter(c => c.id !== id));
  }

  function updateCartQty(id, delta) {
    const item = stock.find(s => s.id === id);
    setCart(prev => prev.map(c => {
      if (c.id !== id) return c;
      const newQty = c.qty + delta;
      if (newQty <= 0) return null;
      if (newQty > item.stock) return c;
      return { ...c, qty: newQty };
    }).filter(Boolean));
  }

  function checkout() {
    if (cart.length === 0) return;
    const saleId = `#${String(sales.length + 1).padStart(4, "0")}`;
    const sale = { id: saleId, items: [...cart], total: cartTotal, time: new Date().toLocaleString() };
    setSales(prev => [sale, ...prev]);
    setStock(prev => prev.map(item => {
      const cartItem = cart.find(c => c.id === item.id);
      return cartItem ? { ...item, stock: item.stock - cartItem.qty } : item;
    }));
    setCart([]);
    setCheckoutMsg(`Sale ${saleId} complete — KSh ${cartTotal.toLocaleString()} received`);
    setTimeout(() => setCheckoutMsg(null), 3000);
  }

  function saveEdit() {
    setStock(prev => prev.map(i => i.id === editItem.id ? editItem : i));
    setEditItem(null);
  }

  function saveNewItem() {
    if (!newItem.name || !newItem.price || !newItem.stock || !newItem.sku) return;
    const id = Math.max(...stock.map(i => i.id)) + 1;
    setStock(prev => [...prev, { ...newItem, id, price: parseFloat(newItem.price), stock: parseInt(newItem.stock), low: parseInt(newItem.low) || 5 }]);
    setNewItem({ name: "", category: "Tools", price: "", stock: "", sku: "", low: "" });
    setAddItem(false);
  }

  function deleteItem(id) {
    setStock(prev => prev.filter(i => i.id !== id));
  }

  return (
    <div style={{ fontFamily: "'Courier New', monospace", background: "#0f1117", minHeight: "100vh", color: "#e8e0d0" }}>
      {/* Header */}
      <div style={{ background: "#1a1d27", borderBottom: "2px solid #f59e0b", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 56 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 22, color: "#f59e0b" }}>⚙</span>
          <div>
            <div style={{ fontWeight: "bold", fontSize: 14, letterSpacing: 2, color: "#f59e0b", textTransform: "uppercase", lineHeight: 1.2 }}>Albright HDW Enterprise Ltd</div>
            <div style={{ fontSize: 9, color: "#a09880", letterSpacing: 3 }}>POINT OF SALE SYSTEM</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {["pos","inventory","history"].map(v => (
            <button key={v} onClick={() => setView(v)} style={{
              background: view === v ? "#f59e0b" : "transparent",
              color: view === v ? "#0f1117" : "#a09880",
              border: "1px solid " + (view === v ? "#f59e0b" : "#333"),
              padding: "6px 16px", cursor: "pointer", fontSize: 11,
              letterSpacing: 2, textTransform: "uppercase", fontFamily: "inherit"
            }}>{v}</button>
          ))}
        </div>
        {lowStockItems.length > 0 && (
          <div style={{ background: "#7f1d1d", border: "1px solid #ef4444", padding: "4px 12px", fontSize: 11, color: "#fca5a5", letterSpacing: 1 }}>
            ⚠ {lowStockItems.length} LOW STOCK
          </div>
        )}
      </div>

      {checkoutMsg && (
        <div style={{ background: "#14532d", borderBottom: "1px solid #22c55e", padding: "10px 24px", color: "#86efac", fontSize: 13, letterSpacing: 1, textAlign: "center" }}>
          ✓ {checkoutMsg}
        </div>
      )}

      {/* POS VIEW */}
      {view === "pos" && (
        <div style={{ display: "flex", height: "calc(100vh - 56px)" }}>
          {/* Product Grid */}
          <div style={{ flex: 1, padding: 20, overflowY: "auto" }}>
            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
              <input
                placeholder="Search product or SKU..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ flex: 1, minWidth: 180, background: "#1a1d27", border: "1px solid #333", color: "#e8e0d0", padding: "8px 12px", fontSize: 12, fontFamily: "inherit", outline: "none" }}
              />
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                {categories.map(c => (
                  <button key={c} onClick={() => setCatFilter(c)} style={{
                    background: catFilter === c ? "#f59e0b" : "#1a1d27",
                    color: catFilter === c ? "#0f1117" : "#a09880",
                    border: "1px solid #333", padding: "6px 10px", cursor: "pointer",
                    fontSize: 10, letterSpacing: 1, fontFamily: "inherit"
                  }}>{c.toUpperCase()}</button>
                ))}
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12 }}>
              {filtered.map(item => (
                <div key={item.id} onClick={() => addToCart(item)} style={{
                  background: "#1a1d27", border: item.stock === 0 ? "1px solid #333" : item.stock <= item.low ? "1px solid #f59e0b" : "1px solid #2a2d37",
                  padding: 14, cursor: item.stock === 0 ? "not-allowed" : "pointer", opacity: item.stock === 0 ? 0.4 : 1,
                  transition: "border-color 0.15s"
                }}>
                  <div style={{ fontSize: 9, color: "#666", letterSpacing: 1, marginBottom: 4 }}>{item.sku} · {item.category.toUpperCase()}</div>
                  <div style={{ fontSize: 13, fontWeight: "bold", marginBottom: 6, lineHeight: 1.3 }}>{item.name}</div>
                  <div style={{ fontSize: 18, color: "#f59e0b", fontWeight: "bold" }}>KSh {item.price.toLocaleString()}</div>
                  <div style={{ fontSize: 10, marginTop: 6, color: item.stock <= item.low ? "#fbbf24" : "#6b7280" }}>
                    {item.stock === 0 ? "OUT OF STOCK" : `${item.stock} in stock`}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cart */}
          <div style={{ width: 300, background: "#1a1d27", borderLeft: "2px solid #2a2d37", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "14px 16px", borderBottom: "1px solid #2a2d37", fontSize: 11, letterSpacing: 2, color: "#a09880" }}>CURRENT SALE</div>
            <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
              {cart.length === 0 && (
                <div style={{ textAlign: "center", color: "#444", fontSize: 12, marginTop: 40, letterSpacing: 1 }}>NO ITEMS ADDED</div>
              )}
              {cart.map(item => (
                <div key={item.id} style={{ padding: "10px 16px", borderBottom: "1px solid #22252f" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 12, flex: 1 }}>{item.name}</span>
                    <button onClick={() => removeFromCart(item.id)} style={{ background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 14 }}>×</button>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <button onClick={() => updateCartQty(item.id, -1)} style={{ background: "#2a2d37", border: "none", color: "#e8e0d0", width: 22, height: 22, cursor: "pointer", fontFamily: "inherit" }}>−</button>
                      <span style={{ fontSize: 13, minWidth: 20, textAlign: "center" }}>{item.qty}</span>
                      <button onClick={() => updateCartQty(item.id, 1)} style={{ background: "#2a2d37", border: "none", color: "#e8e0d0", width: 22, height: 22, cursor: "pointer", fontFamily: "inherit" }}>+</button>
                    </div>
                    <span style={{ color: "#f59e0b", fontSize: 13, fontWeight: "bold" }}>KSh {(item.price * item.qty).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ borderTop: "2px solid #f59e0b", padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
                <span style={{ fontSize: 12, letterSpacing: 1, color: "#a09880" }}>TOTAL</span>
                <span style={{ fontSize: 22, fontWeight: "bold", color: "#f59e0b" }}>KSh {cartTotal.toLocaleString()}</span>
              </div>
              <button onClick={checkout} disabled={cart.length === 0} style={{
                width: "100%", background: cart.length === 0 ? "#2a2d37" : "#f59e0b",
                color: cart.length === 0 ? "#555" : "#0f1117", border: "none", padding: "12px 0",
                fontSize: 12, letterSpacing: 2, fontWeight: "bold", cursor: cart.length === 0 ? "not-allowed" : "pointer",
                fontFamily: "inherit", textTransform: "uppercase"
              }}>COMPLETE SALE</button>
              {cart.length > 0 && (
                <button onClick={() => setCart([])} style={{ width: "100%", background: "none", border: "1px solid #333", color: "#666", padding: "8px 0", fontSize: 10, letterSpacing: 2, cursor: "pointer", marginTop: 6, fontFamily: "inherit" }}>CLEAR CART</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* INVENTORY VIEW */}
      {view === "inventory" && (
        <div style={{ padding: 24, overflowY: "auto", height: "calc(100vh - 56px)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div style={{ fontSize: 11, letterSpacing: 2, color: "#a09880" }}>STOCK MANAGEMENT — {stock.length} ITEMS</div>
            <button onClick={() => setAddItem(true)} style={{ background: "#f59e0b", color: "#0f1117", border: "none", padding: "8px 16px", fontSize: 11, letterSpacing: 2, cursor: "pointer", fontFamily: "inherit" }}>+ ADD ITEM</button>
          </div>

          {addItem && (
            <div style={{ background: "#1a1d27", border: "1px solid #f59e0b", padding: 20, marginBottom: 16 }}>
              <div style={{ fontSize: 11, letterSpacing: 2, color: "#f59e0b", marginBottom: 14 }}>NEW ITEM</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10 }}>
                {[["name","Name"],["sku","SKU"],["price","Price"],["stock","Stock"],["low","Low Alert"]].map(([field, label]) => (
                  <div key={field}>
                    <div style={{ fontSize: 9, color: "#666", letterSpacing: 1, marginBottom: 4 }}>{label.toUpperCase()}</div>
                    <input value={newItem[field]} onChange={e => setNewItem(p => ({...p, [field]: e.target.value}))}
                      style={{ width: "100%", background: "#0f1117", border: "1px solid #333", color: "#e8e0d0", padding: "6px 8px", fontSize: 12, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
                  </div>
                ))}
                <div>
                  <div style={{ fontSize: 9, color: "#666", letterSpacing: 1, marginBottom: 4 }}>CATEGORY</div>
                  <select value={newItem.category} onChange={e => setNewItem(p => ({...p, category: e.target.value}))}
                    style={{ width: "100%", background: "#0f1117", border: "1px solid #333", color: "#e8e0d0", padding: "6px 8px", fontSize: 12, fontFamily: "inherit" }}>
                    {categories.filter(c => c !== "All").map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                <button onClick={saveNewItem} style={{ background: "#f59e0b", color: "#0f1117", border: "none", padding: "8px 20px", fontSize: 11, letterSpacing: 1, cursor: "pointer", fontFamily: "inherit" }}>SAVE</button>
                <button onClick={() => setAddItem(false)} style={{ background: "none", border: "1px solid #333", color: "#666", padding: "8px 20px", fontSize: 11, letterSpacing: 1, cursor: "pointer", fontFamily: "inherit" }}>CANCEL</button>
              </div>
            </div>
          )}

          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #f59e0b" }}>
                {["SKU","NAME","CATEGORY","PRICE","STOCK","LOW ALERT","STATUS","ACTIONS"].map(h => (
                  <th key={h} style={{ padding: "10px 12px", textAlign: "left", fontSize: 10, letterSpacing: 1.5, color: "#a09880", fontWeight: "normal" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stock.map(item => (
                <tr key={item.id} style={{ borderBottom: "1px solid #1f2230" }}>
                  {editItem?.id === item.id ? (
                    <>
                      <td style={{ padding: "8px 12px", color: "#666", fontSize: 10 }}>{item.sku}</td>
                      {["name","price","stock","low"].map(field => (
                        <td key={field} style={{ padding: "4px 8px" }} colSpan={field === "name" ? 1 : 1}>
                          <input value={editItem[field]} onChange={e => setEditItem(p => ({...p, [field]: field === "name" ? e.target.value : e.target.value}))}
                            style={{ background: "#0f1117", border: "1px solid #f59e0b", color: "#e8e0d0", padding: "4px 6px", width: "90%", fontSize: 11, fontFamily: "inherit" }} />
                        </td>
                      ))}
                      <td style={{ padding: "4px 8px" }}>
                        <select value={editItem.category} onChange={e => setEditItem(p => ({...p, category: e.target.value}))}
                          style={{ background: "#0f1117", border: "1px solid #333", color: "#e8e0d0", fontSize: 11, fontFamily: "inherit", padding: "4px 6px" }}>
                          {categories.filter(c => c !== "All").map(c => <option key={c}>{c}</option>)}
                        </select>
                      </td>
                      <td style={{ padding: "4px 12px" }}>—</td>
                      <td style={{ padding: "4px 12px" }}>
                        <button onClick={saveEdit} style={{ background: "#22c55e", color: "#0f1117", border: "none", padding: "4px 10px", fontSize: 10, cursor: "pointer", fontFamily: "inherit", marginRight: 4 }}>SAVE</button>
                        <button onClick={() => setEditItem(null)} style={{ background: "none", border: "1px solid #333", color: "#666", padding: "4px 10px", fontSize: 10, cursor: "pointer", fontFamily: "inherit" }}>×</button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td style={{ padding: "10px 12px", color: "#555", fontSize: 10, letterSpacing: 1 }}>{item.sku}</td>
                      <td style={{ padding: "10px 12px" }}>{item.name}</td>
                      <td style={{ padding: "10px 12px", color: "#a09880", fontSize: 10 }}>{item.category}</td>
                      <td style={{ padding: "10px 12px", color: "#f59e0b" }}>KSh {parseInt(item.price).toLocaleString()}</td>
                      <td style={{ padding: "10px 12px", fontWeight: "bold" }}>{item.stock}</td>
                      <td style={{ padding: "10px 12px", color: "#555" }}>{item.low}</td>
                      <td style={{ padding: "10px 12px" }}>
                        <span style={{
                          fontSize: 9, letterSpacing: 1, padding: "3px 8px",
                          background: item.stock === 0 ? "#450a0a" : item.stock <= item.low ? "#451a03" : "#052e16",
                          color: item.stock === 0 ? "#f87171" : item.stock <= item.low ? "#fbbf24" : "#4ade80",
                          border: `1px solid ${item.stock === 0 ? "#ef4444" : item.stock <= item.low ? "#f59e0b" : "#22c55e"}`
                        }}>
                          {item.stock === 0 ? "OUT" : item.stock <= item.low ? "LOW" : "OK"}
                        </span>
                      </td>
                      <td style={{ padding: "10px 12px" }}>
                        <button onClick={() => setEditItem({...item})} style={{ background: "none", border: "1px solid #333", color: "#a09880", padding: "3px 10px", fontSize: 10, cursor: "pointer", fontFamily: "inherit", marginRight: 4 }}>EDIT</button>
                        <button onClick={() => deleteItem(item.id)} style={{ background: "none", border: "1px solid #450a0a", color: "#f87171", padding: "3px 10px", fontSize: 10, cursor: "pointer", fontFamily: "inherit" }}>DEL</button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* HISTORY VIEW */}
      {view === "history" && (
        <div style={{ padding: 24, overflowY: "auto", height: "calc(100vh - 56px)" }}>
          <div style={{ fontSize: 11, letterSpacing: 2, color: "#a09880", marginBottom: 20 }}>SALES HISTORY — {sales.length} TRANSACTIONS</div>
          {sales.length === 0 ? (
            <div style={{ textAlign: "center", color: "#333", marginTop: 60, fontSize: 12, letterSpacing: 2 }}>NO SALES RECORDED YET</div>
          ) : sales.map(sale => (
            <div key={sale.id} style={{ background: "#1a1d27", border: "1px solid #2a2d37", padding: 16, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, borderBottom: "1px solid #2a2d37", paddingBottom: 10 }}>
                <div>
                  <span style={{ color: "#f59e0b", fontWeight: "bold", fontSize: 14 }}>{sale.id}</span>
                  <span style={{ color: "#555", fontSize: 10, marginLeft: 12, letterSpacing: 1 }}>{sale.time}</span>
                </div>
                <span style={{ color: "#4ade80", fontWeight: "bold", fontSize: 16 }}>KSh {sale.total.toLocaleString()}</span>
              </div>
              {sale.items.map(item => (
                <div key={item.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#a09880", marginBottom: 4 }}>
                  <span>{item.name} × {item.qty}</span>
                  <span>KSh {(item.price * item.qty).toLocaleString()}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
