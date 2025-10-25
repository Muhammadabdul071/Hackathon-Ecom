const CART_KEY = 'mini_store_cart';
function getCart(){ return JSON.parse(localStorage.getItem(CART_KEY)||'[]'); }
function clearCart(){ localStorage.removeItem(CART_KEY); }

function renderSummary(){
  const cart=getCart(); const el=document.getElementById('order-summary');
  if(!cart.length){ el.innerHTML='<p>No items in order.</p>'; return; }
  const items=cart.map(i=>`<li>${i.title} x ${i.qty} — $${(i.price*i.qty).toFixed(2)}</li>`).join('');
  const total=cart.reduce((s,i)=>s+i.price*i.qty,0).toFixed(2);
  el.innerHTML=`<ul>${items}</ul><p><strong>Total: $${total}</strong></p>`;
}

document.addEventListener('DOMContentLoaded',()=>{
  renderSummary();
  document.getElementById('checkout-form').addEventListener('submit',e=>{
    e.preventDefault();
    alert('Order placed successfully!');
    clearCart();
    window.location.href='index.html';
  });
});
