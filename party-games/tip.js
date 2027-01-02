// The small tip button under the list of games.
import qrcode from './shared/vendor/qrcode.mjs';

const ID = 'jona.mailbox@okhdfcbank';
const PAY = `upi://pay?pa=${ID}&pn=${encodeURIComponent('Jona Frank')}&cu=INR&tn=${encodeURIComponent('Party games')}`;

const box = document.getElementById('tip');
const open = document.getElementById('tip-open');
const copy = box.querySelector('[data-copy]');

open.hidden = false;
open.onclick = () => {
  if (!box.querySelector('svg')) {
    const q = qrcode(0, 'M');
    q.addData(PAY);
    q.make();
    box.querySelector('.qr').innerHTML = q.createSvgTag({ scalable: true, margin: 0 });
    box.querySelector('b').textContent = ID;
    box.querySelector('[data-pay]').href = PAY;
  }
  copy.textContent = 'Copy UPI ID';
  box.showModal();
};
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(ID);
    copy.textContent = 'Copied';
  } catch {
    getSelection().selectAllChildren(box.querySelector('b'));
    copy.textContent = 'Press and hold to copy';
  }
};
box.onclick = (e) => { if (e.target === box || e.target.closest('[data-close]')) box.close(); };
