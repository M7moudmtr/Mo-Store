// تنسيق الأسعار بالعملة المصرية
const fmt = new Intl.NumberFormat('ar-EG',{style:'currency', currency:'EGP'});

// مفاتيح LocalStorage
const CART_KEY='store_cart_v1', WISH_KEY='store_wish_v1';

// دوال التخزين والجلب
function getLS(k,f){ try{return JSON.parse(localStorage.getItem(k)||f)}catch{return JSON.parse(f)}}
function setLS(k,v){ localStorage.setItem(k, JSON.stringify(v)) }

// 🛒 إدارة السلة
function getCart(){ return getLS(CART_KEY,'[]'); }
function saveCart(v){ setLS(CART_KEY,v); updateCounters(); }
function addToCart(p,qty=1){
  const c=getCart();
  const i=c.findIndex(x=>x.id===p.id);
  if(i>=0) c[i].qty += qty;
  else c.push({id:p.id,name:p.name,price:p.price,currency:p.currency||'EGP',qty});
  saveCart(c);
  toast('تمت الإضافة إلى السلة ✅');
}
async function addToCartById(id, qty=1){
  let list=[];
  if (Array.isArray(window.PRODUCTS)) list = window.PRODUCTS;
  else { try{ const r=await fetch('./products.json',{cache:'no-store'}); list=await r.json(); } catch { list=[]; } }
  const p = list.find(x=>x.id===id);
  if(!p){ alert('المنتج غير موجود'); return; }
  addToCart({ id:p.id, name:p.name, price:p.price, currency:p.currency||'EGP' }, qty);
}
function removeFromCart(id){ saveCart(getCart().filter(x=>x.id!==id)); renderCart && renderCart(); }
function setQty(id,qty){ 
  const c=getCart(); 
  const i=c.findIndex(x=>x.id===id); 
  if(i>=0){ 
    c[i].qty=Math.max(1,qty|0); 
    saveCart(c);
    renderCart && renderCart();
  } 
}

// 💖 إدارة المفضلة
function getWish(){ return getLS(WISH_KEY,'[]'); }
function toggleWish(id){ 
  let w=getWish(); 
  w=w.includes(id)?w.filter(x=>x!==id):[...w,id]; 
  setLS(WISH_KEY,w); 
  updateCounters(); 
  return w.includes(id); 
}

// 🔢 عدادات
function cartCount(){ return getCart().reduce((s,i)=>s+(i.qty||0),0); }
function wishCount(){ return getWish().length; }
function updateCounters(){
  const c=document.getElementById('cart-count'); if(c) c.textContent=cartCount();
  const w=document.getElementById('wish-count'); if(w) w.textContent=wishCount();
}

// 🔔 Toast Messages
function toast(msg){
  const t=document.getElementById('toast'); if(!t) return;
  t.textContent=msg; 
  t.classList.add('show'); 
  setTimeout(()=>t.classList.remove('show'),1800);
}

// 🛒 عرض محتوى السلة (للاستخدام في cart.html)
function renderCart(){
  const cart = getCart();
  const container = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");

  if(!container) return;

  container.innerHTML = "";

  if(cart.length === 0){
    container.innerHTML = "<p>السلة فارغة 🛒</p>";
    totalEl.textContent = fmt.format(0);
    return;
  }

  cart.forEach(item => {
    const row = document.createElement("div");
    row.classList.add("cart-row");

    row.innerHTML = `
      <span>${item.name}</span>
      <span>${fmt.format(item.price)}</span>
      <input type="number" value="${item.qty}" min="1" onchange="setQty(${item.id}, this.value)">
      <button onclick="removeFromCart(${item.id})">❌</button>
    `;
    container.appendChild(row);
  });

  const total = cart.reduce((sum,i)=>sum+(i.price*i.qty),0);
  totalEl.textContent = fmt.format(total);
}
