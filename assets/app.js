(() => {
  const { products: P, wa, ig, brand } = window.SC;
  const $ = s => document.querySelector(s);
  const rp = n => 'Rp' + n.toLocaleString('id-ID');
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem('sc_cart')) || {}; } catch (e) {}
  const save = () => { try { localStorage.setItem('sc_cart', JSON.stringify(cart)); } catch (e) {} };
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2200); };

  function add(id, q = 1) { cart[id] = (cart[id] || 0) + q; save(); render(); toast(P[id].name + ' masuk keranjang'); }
  function render() {
    const ids = Object.keys(cart).filter(i => P[i] && cart[i] > 0);
    const count = ids.reduce((s, i) => s + cart[i], 0);
    $('#cartCount').textContent = count;
    $('#dfoot').hidden = !ids.length;
    $('#items').innerHTML = ids.length ? ids.map(i => `
      <div class="it"><img src="img/${i}.jpg" alt="">
        <div><b>${P[i].name}</b><small>${rp(P[i].price)}</small><br><button class="rm" data-rm="${i}">Hapus</button></div>
        <div class="qty"><button data-dec="${i}" aria-label="Kurangi">−</button><span>${cart[i]}</span><button data-inc="${i}" aria-label="Tambah">+</button></div>
      </div>`).join('') : '<p class="empty">Keranjangmu masih kosong.<br>Pilih jepit atau pin yang kamu suka dulu, ya.</p>';
    $('#total').textContent = rp(ids.reduce((s, i) => s + cart[i] * P[i].price, 0));
  }
  const openCart = on => { $('#drawer').classList.toggle('on', on); $('#veil').classList.toggle('on', on); };

  // Modal detail produk
  let cur = null, qty = 1;
  function openModal(id) {
    cur = id; qty = 1; const p = P[id];
    $('#mImg').src = 'img/' + id + '.jpg'; $('#mImg').alt = p.name;
    $('#mTitle').textContent = p.name; $('#mDesc').textContent = p.desc;
    $('#mPrice').textContent = rp(p.price); $('#mQty').textContent = 1;
    $('#modal').showModal();
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('button,a'); if (!t) return;
    const d = t.dataset;
    if (d.open) openModal(d.open);
    else if (d.add) add(d.add);
    else if (d.inc) { cart[d.inc]++; save(); render(); }
    else if (d.dec) { cart[d.dec]--; if (cart[d.dec] < 1) delete cart[d.dec]; save(); render(); }
    else if (d.rm) { delete cart[d.rm]; save(); render(); }
    else if (d.filter) {
      document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === t));
      document.querySelectorAll('.card').forEach(c => c.hidden = d.filter !== 'all' && c.dataset.cat !== d.filter);
    }
    else if (d.close !== undefined) $('#modal').close();
    else if (d.closecart !== undefined) openCart(false);
  });
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') e.target.close(); });
  $('#mMinus').onclick = () => { qty = Math.max(1, qty - 1); $('#mQty').textContent = qty; };
  $('#mPlus').onclick = () => { qty++; $('#mQty').textContent = qty; };
  $('#mAdd').onclick = () => { add(cur, qty); $('#modal').close(); };
  $('#openCart').onclick = () => openCart(true);
  $('#veil').onclick = () => openCart(false);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') openCart(false); });

  // Checkout
  function orderText() {
    const ids = Object.keys(cart).filter(i => P[i] && cart[i] > 0);
    const total = ids.reduce((s, i) => s + cart[i] * P[i].price, 0);
    const name = $('#cName').value.trim(), note = $('#cNote').value.trim();
    return `Halo ${brand}! Aku mau pesan:\n` +
      ids.map((i, n) => `${n + 1}. ${P[i].name} x${cart[i]} = ${rp(P[i].price * cart[i])}`).join('\n') +
      `\n\nTotal: ${rp(total)} (belum ongkir)` + (name ? `\nNama: ${name}` : '') + (note ? `\nCatatan: ${note}` : '') +
      '\n\nTerima kasih!';
  }
  $('#chkWa').onclick = () => window.open(`https://wa.me/${wa}?text=${encodeURIComponent(orderText())}`, '_blank', 'noopener');
  $('#chkIg').onclick = async () => {
    const text = orderText();
    try { await navigator.clipboard.writeText(text); toast('Pesanan disalin. Tempel di DM Instagram ya!'); }
    catch (e) { prompt('Salin pesanan ini lalu tempel di DM Instagram:', text); }
    setTimeout(() => window.open(`https://ig.me/m/${ig}`, '_blank', 'noopener'), 900);
  };
  render();
})();
