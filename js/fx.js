// Petits effets rigolos : pluie de pièces quand on récompense, billets qui s'envolent quand on pénalise.
const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function burst(kind) {
  if (reduced()) return;
  const W = window.innerWidth, H = window.innerHeight;
  const layer = document.createElement('div');
  layer.className = 'fx';
  const n = kind === 'plus' ? 22 : 14;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    if (kind === 'plus') { // ça pleut des pièces
      p.textContent = pick(['🪙', '🪙', '💰', '🤑', '💵', '✨']);
      p.style.cssText = `--x:${rnd(0, W - 30)}px;--y:-40px;--dx:${rnd(-40, 40)}px;--dy:${H + 80}px;--r:${rnd(-540, 540)}deg;` +
        `--s:${rnd(24, 44)}px;--t:${rnd(1.1, 1.9)}s;--d:${rnd(0, 0.45)}s`;
    } else { // les billets s'envolent depuis le bouton rouge
      p.textContent = pick(['💸', '💸', '💸', '😭', '💔']);
      p.style.cssText = `--x:${rnd(W * 0.12, W * 0.42)}px;--y:${H - 150}px;--dx:${rnd(-120, 160)}px;--dy:${-rnd(H * 0.35, H * 0.7)}px;` +
        `--r:${rnd(-200, 200)}deg;--s:${rnd(26, 44)}px;--t:${rnd(0.9, 1.5)}s;--d:${rnd(0, 0.25)}s`;
    }
    layer.append(p);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 2600);
}
