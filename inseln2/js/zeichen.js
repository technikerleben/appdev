// Kleine Warenzeichen, auch bei schmalen Bildschirmen mit klarer Silhouette.
const bilder={
  fisch:'<path fill="#53b9d1" d="M22 6L16 10Q7 3 1 12Q7 21 16 14L22 18L21 12Z"/><path fill="#d0f0ef" d="M2 13Q7 19 15 13Q7 15 2 13"/><circle cx="6" cy="11" r="1"/>',
  holz:'<path fill="#99512b" d="M2 13L13 3Q19 2 19 10L10 19Z"/><circle fill="#e6a658" cx="6" cy="15" r="5"/><path fill="#b36733" d="M10 15L19 7Q24 8 23 14L15 21Z"/><circle fill="#ffd288" cx="13" cy="18" r="4"/>',
  stein:'<path fill="#a5b4be" d="M1 17L4 8L12 4L19 7L23 17L14 21L6 20Z"/><path fill="#e6f4f3" d="M4 8L12 4L19 7L10 12Z"/><path fill="#75889c" d="M10 12L19 7L23 17L14 21Z"/>',
  korn:'<path fill="#ffc052" d="M12 11Q5 6 12 1Q19 6 12 11M12 15Q4 14 5 7Q12 8 12 15Q12 8 19 7Q20 14 12 15M12 21Q4 20 4 13Q12 13 12 21Q12 13 20 13Q20 20 12 21L12 23"/>',
  brot:'<path fill="#e99937" d="M2 13Q6 4 17 5Q24 6 22 13Q19 20 7 20Q0 20 2 13Z"/><path stroke="#ffdf91" stroke-width="2.5" d="M7 10L10 14M12 8L15 12M17 7L19 10"/>',
  wolle:'<path fill="#fff9ef" d="M6 19Q0 19 2 12Q0 6 7 6Q10 1 15 5Q22 4 21 11Q26 17 18 19Q15 23 11 20Q8 23 6 19Z"/><path fill="none" stroke="#ad9e93" d="M6 14Q5 8 10 10Q14 13 11 14M15 7Q20 10 16 14"/>',
  still:'<path stroke="#df6946" stroke-width="5" d="M7 4V20M17 4V20"/>',
  leute:'<circle cx="12" cy="7" r="5" fill="#ffd490"/><path fill="#469eaa" d="M3 22Q4 7 12 13Q20 7 21 22Z"/>'
};
export function zeichen(k,gr=24){
  const symbol=bilder[k]||'<circle cx="12" cy="12" r="10" fill="'+({froh:'#b7da84',maessig:'#ffcf73',traurig:'#ff9562'}[k]||'#fff3df')+'"/><path d="M8 9v1M16 9v1M8 15Q12 '+({froh:20,maessig:15,traurig:11}[k]||15)+' 16 15" fill="none"/>';
  return `<svg class="z" aria-hidden="true" width="${gr}" height="${gr}" viewBox="0 0 24 24" stroke="#48392c" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round">${symbol}</svg>`;
}
