/* Hand-drawn vector plates for a French-suited deck. No external resources. */
const DeckArt = (() => {
  const suits = {
    H:['Herz','M0 16C-6 10-19 2-17-8Q-12-22 0-10Q12-22 17-8C19 2 6 10 0 16Z'],
    D:['Karo','M0-19 14 0 0 19-14 0Z'],
    S:['Pik','M0-19C-3-13-19-4-17 5Q-14 17-2 9Q-3 15-7 18H7Q3 15 2 9Q14 17 17 5C19-4 3-13 0-19Z'],
    C:['Kreuz','M-5-3A9 9 0 1 1 5-3A9 9 0 1 1 2 8Q3 15 7 18H-7Q-3 15-2 8A9 9 0 1 1-5-3Z']
  };
  const names={B:'Bube',D:'Dame',K:'König',A:'Ass'};
  function star(x,y,r){
    return '<path transform="translate('+x+' '+y+') scale('+r/10+')" fill="currentColor" d="M0-11 2-2 9 0 2 2 0 11-2 2-9 0-2-2Z"/>';
  }
  const rays = Array.from({length:48},(_,i)=>'<path transform="rotate('+i*7.5+')" d="M0 -46v-'+(i%2?7:13)+'"/>').join('');
  const gem = '<path fill="currentColor" d="M0-5 4 0 0 5-4 0Z"/>';
  const branch = '<path d="M-59 35Q-38 66 0 67M-51 45q-12-3-14-12 11 2 14 12Zm10 8q-2-10-10-14 1 10 10 14Zm2 2q-14 1-17-6 7-1 17 6Zm12 6q-8-4-11-13 8 3 11 13Zm2 1q-10 5-19-2 8-2 19 2Zm14 4q-12-6-12-12 10 4 12 12Zm2 1q-9 7-19 1 10-3 19-1Z"/>';
  function border(){
    return '<g fill="none" stroke="#99622f" stroke-width="1.25">'+branch+'<g transform="scale(-1 1)">'+branch+'</g><g stroke-width=".9" opacity=".8">'+rays+'</g></g>';
  }
  const art={
    sword:'<g transform="rotate(32)" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><path fill="#eee7d2" d="M-8 22V-44L0-63 8-44V22Z"/><path fill="currentColor" d="M0-51 5-41V20H0Z"/><path fill="#b8873d" d="M-4 27H4V55H-4Z"/><path d="M-4 36l8-5m-8 13 8-5m-8 12 8-5"/><path fill="#d3a24e" d="M-27 13-21 20H21L27 13 30 25 10 27 0 34-10 27-30 25Z"/><path fill="currentColor" d="M0 16 6 24 0 31-6 24ZM0 51 7 58 0 65-7 58Z"/></g>',
    elixir:'<g stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path fill="#cd9b54" d="M-12-50H12L10-37H-10Z"/><path fill="#fff3d4" d="M-12-35H12V-15C57 4 33 47 15 47H-15C-33 47-57 4-12-15Z"/><rect x="-17" y="-39" width="34" height="9" rx="3" fill="#efd5a8"/><path fill="currentColor" d="M-26 5Q-11-3 1 4T26 5Q33 24 13 40H-13Q-33 24-26 5Z"/><path d="M-18-36H15M-13-22 13-27" fill="none"/><path d="M-17 30Q-24 19-20 12" stroke="#fff1d2" stroke-linecap="round"/></g><g style="color:#ffebc7">'+star(6,23,11)+'</g>'+star(24,-20,8)+star(-29,-8,6),
    skull:'<g stroke="currentColor" stroke-width="3" stroke-linejoin="round" fill="#efe0b9"><path d="M-32 8C-51-45 0-43 0-43S51-45 32 8L35 17 21 24 17 39Q0 45-17 39L-21 24-35 17Z"/><path d="M-18 25-8 28M18 25 8 28M-10 32v10M0 32v10M10 32v10M-19-36-14-26-20-24-11-16" fill="none"/></g><path fill="currentColor" d="M-27-9Q-20-12-6-1C-5 17-32 15-27-9ZM27-9Q20-12 6-1C5 17 32 15 27-9ZM0 9 6 21 0 19-6 21Z"/><path fill="none" stroke="currentColor" stroke-width="1.6" d="M-30-13q3-15 9-16M-26-13l3-7M15 15l9-2M-15 15l-9-2M25-17l-5-9M22-15l-4-6"/>',
    tower:'<g stroke="currentColor" stroke-width="2.5"><path d="M-21 32-18-19-27-26V-42H-16V-33H-5V-42H5V-33H16V-42H27V-26L18-19 21 32Z" fill="#e1c692"/><path d="M-18-19H18M-19-12H19M-19-4H19M-19 5H19M-19 14H19M-19 23H19M-8-19v7M8-19v7M0-12v8M-10-4v9M10-4v9M-14 14v9M14 14v9" fill="none" opacity=".7"/><path d="M-8 33V17Q0 3 8 17V33ZM-2-8V-16H2V-8ZM-31 34H31V39H-31Z" fill="currentColor"/></g>'
  };
  function face(suit,rank,plate=''){
    const [name,shape]=suits[suit], dark=suit==='C'||suit==='S';
    const color=dark?'#202629':'#a32e2a';
    const corner='<text x="23" y="36" font-family="Georgia,serif" text-anchor="middle" fill="currentColor" font-size="'+(rank==10?27:32)+'" font-weight="bold">'+rank+'</text><path d="'+shape+'" fill="currentColor" transform="translate(23 53) scale(.61)"/>';
    const illustration=art[plate]||'<path d="'+shape+'" fill="currentColor" transform="scale(2.32)"/>';
    return '<svg class="deckface" viewBox="0 0 180 260" role="img" aria-label="'+name+' '+(names[rank]||rank)+'" style="color:'+color+'"><rect x="7" y="7" width="166" height="246" rx="7" fill="none" stroke="#a07242" opacity=".7"/>'+corner+'<g transform="translate(180 260) rotate(180)">'+corner+'</g><g transform="translate(90 126)">'+border()+illustration+star(-50,-37,6)+star(53,28,5)+star(44,-40,4)+'</g><g transform="translate(90 31)">'+gem+'</g><g transform="translate(90 228)">'+gem+'</g></svg>';
  }
  return {face,art,star};
})();
