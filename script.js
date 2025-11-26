

(() => {
  const songs = [
    {
      id: 0,
      title: "52 Bars",
      artist: "Karan Aujla",
      src: "./audios/52 Bars.mp3",         
      cover: "https://th.bing.com/th/id/OIP.94LtI104waOSWXdXu147cwHaHa?w=169&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",    
      artistImg: "./imgs/aujla-artist.jpeg",
      about: "(born January 18, 1997, in Ghurala village, Ludhiana, Punjab, India) is a renowned Indo-Canadian singer, rapper, and songwriter in the Punjabi music industry."
    },
    {
      id: 1,
      title: "Yaara Tere Warga",
      artist: "Jass Manak",
      src: "./audios/Yaara Tere Warga.mpeg",
      cover: "https://th.bing.com/th/id/OIP.0_89nc23y4nGFTBcjjIiAgHaHa?w=162&h=186&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
      artistImg: "./imgs/manak-artist.jpeg",
      about: "(born 12 February 1999)is an Indian singer-songwriter.He is known for the songs 'Prada','Suit-Punjabi','Lehanga','Viah' and 'Boss'."
    },
    {
      id: 2,
      title: "3 59 AM",
      artist: "Divine",
      src: "./audios/3 59 AM.mpeg",
      cover: "https://th.bing.com/th/id/OIP.PrSiurFHSGQDhpDvHTIszQAAAA?w=171&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
      artistImg: "./imgs/divine-artist.jpeg",
      about: "born on October 2, 1990, in Mumbai. Widely regarded as a pioneer of Indian hip-hop, Divine gained prominence with his breakout single 'Yeh Mera Bombay'."
    },
    {
      id: 3,
      title: "Flex & Follow up",
      artist: "Parmish Verma",
      src: "./audios/Flex & Follow up.mpeg",
      cover: "./imgs/parmish-album.jpeg",
      artistImg: "./imgs/parmish-artist.webp",
      about: "(born 3 July 1990) is an Indian singer, rapper, music video director, videographer and actor associated with the Punjabi Music and Punjabi Film Industry."
    }
  ];
  /* ====================================================================== */

  let queue = songs.map(s => s.id); 
  let currentSongId = queue[0];
  let isPlaying = false;
  let isShuffle = false;
  let repeatMode = 'none'; // 'none' | 'one' | 'all'
  let favorites = JSON.parse(localStorage.getItem('rishi_favs') || '[]');

  // Audio element
  const audio = new Audio();
  audio.preload = 'metadata';

  const searchInput = document.querySelector('.search-space');
  const searchIcon = document.querySelector('.search-icon');

  const slideEls = Array.from(document.querySelectorAll('.slide-container .slides'));
  const imgSection = document.querySelector('.img-section');
  const songTitleEl = document.querySelector('.player-box .song h3');
  const songArtistEl = document.querySelector('.player-box .artist h4');

  const shuffleBtn = document.querySelector('.shuffle');
  const repeatBtn = document.querySelector('.repeat');
  const queueBtn = document.querySelector('.queue');

  const progressEl = document.querySelector('.progress');
  const currentTimeEl = document.querySelector('.current');
  const totalTimeEl = document.querySelector('.total-length');

  const backBtn = document.querySelector('.backward');
  const favBtn = document.querySelector('.favourite');
  const forwardBtn = document.querySelector('.forward');

  const playBtn = document.querySelector('.pause-play');
  const playIcon = playBtn ? playBtn.querySelector('i') : null;

  // Artist box
  const artistNameEl = document.querySelector('.artist-box .name');
  const artistAboutEl = document.querySelector('.artist-box .about');
  const artistImgEl = document.querySelector('.artist-img');

  // Defensive: check essential elements
  if (!progressEl || slideEls.length < 3 || !imgSection || !playBtn) {
    console.error('app.js: Required HTML elements not found. Make sure your HTML matches the layout you shared.');
  }

  let progressFill = progressEl.querySelector('.progress-fill');
  if (!progressFill) {
    progressFill = document.createElement('div');
    progressFill.className = 'progress-fill';
    progressFill.style.height = '100%';
    progressFill.style.width = '0%';
    progressFill.style.position = 'relative';
    progressFill.style.left = '0';
    progressFill.style.top = '0';
    progressFill.style.borderRadius = 'inherit';
    progressFill.style.boxShadow = 'inset 0 0 6px rgba(255,255,255,0.08)';
    // Keep visual similar: use semi-bright color
    progressFill.style.background = 'linear-gradient(90deg, royalblue 0%, royalblue 100%)';
    progressFill.style.pointerEvents = 'none';
    progressEl.style.position = 'relative';
    progressEl.appendChild(progressFill);
  }

  // utility
  function findSongById(id){ return songs.find(s => s.id === id); }
  function formatTime(s){ if (!s || isNaN(s)) return '00:00'; const m = Math.floor(s/60).toString().padStart(2,'0'); const sec = Math.floor(s%60).toString().padStart(2,'0'); return `${m}:${sec}`; }

  // Save favorites
  function saveFavorites(){ localStorage.setItem('rishi_favs', JSON.stringify(favorites)); }

  // UI setters
  function updatePlayerUIForId(id){
    const s = findSongById(id);
    if(!s) return;
    songTitleEl.textContent = s.title;
    songArtistEl.textContent = s.artist;
    imgSection.style.backgroundImage = `url('${s.cover}')`;
    imgSection.style.backgroundSize = 'cover';
    imgSection.style.backgroundPosition = 'center';
    artistNameEl.textContent = s.artist;
    artistAboutEl.textContent = s.about || '';
    artistImgEl.style.backgroundImage = `url('${s.artistImg}')`;
    artistImgEl.style.backgroundSize = 'cover';
    artistImgEl.style.backgroundPosition = 'center';
    // favorite icon
    if(favorites.includes(id)) favBtn.innerHTML = '<i class="ri-heart-fill" style="color:crimson"></i>';
    else favBtn.innerHTML = '<i class="ri-heart-line"></i>';
  }

  // Render slides based on queue: they represent next1, next2, next3
  function renderSlides(){
    // queue[0] is current
    for(let i=0;i<3;i++){
      const slide = slideEls[i];
      // upcoming index i => queue[(i+1) % queue.length]
      const idx = (i+1) % queue.length;
      const id = queue[idx];
      const s = findSongById(id);
      if(!s) continue;
      // background
      slide.style.backgroundImage = `url('${s.cover}')`;
      slide.style.backgroundSize = 'cover';
      slide.style.backgroundPosition = 'center';
      // set text
      const big = slide.querySelector('.big-text h2');
      const small = slide.querySelector('.small-text h4');
      if(big) big.textContent = s.title;
      if(small) small.textContent = s.artist;
      // store id for click
      slide.dataset.songId = id;
      // mark first upcoming visually by border glow (non-destructive)
      slide.classList.remove('active-upcoming');
      if(i===0) slide.classList.add('active-upcoming');
    }
  }

  // Click slide => play that song
  function onSlideClick(e){
    const el = e.currentTarget;
    const id = Number(el.dataset.songId);
    if(isNaN(id)) return;
    promoteSongToHead(id);
    loadAndPlayCurrent();
    renderSlides();
  }

  // promote given song id to queue head by rotating
  function promoteSongToHead(id){
    while(queue[0] !== id){
      queue.push(queue.shift());
    }
  }

  // Load current (queue[0]) into audio but don't auto-play unless requested
  function loadCurrent(){
    currentSongId = queue[0];
    const s = findSongById(currentSongId);
    if(!s) return;
    audio.src = s.src;
    audio.load();
    updatePlayerUIForId(currentSongId);
    // update duration when metadata loaded
    audio.onloadedmetadata = () => {
      totalTimeEl.textContent = formatTime(audio.duration);
      updateProgress(); // ensure fill correct
    };
  }

  // Play/pause toggles
  async function playCurrent(){
    try {
      await audio.play();
      isPlaying = true;
      if(playIcon) playIcon.className = 'ri-pause-circle-fill pause';
      startProgressUpdater();
    } catch(err){
      console.error('Play failed', err);
    }
  }
  function pauseCurrent(){
    audio.pause();
    isPlaying = false;
    if(playIcon) playIcon.className = 'ri-play-circle-fill pause';
    stopProgressUpdater();
  }
  function togglePlayPause(){
    if(isPlaying) pauseCurrent(); else playCurrent();
  }

  // Next/Prev
  function playNext(){
    // if repeat one -> restart current
    if(repeatMode === 'one'){
      audio.currentTime = 0;
      playCurrent();
      return;
    }
    // rotate head -> push head to tail
    const head = queue.shift();
    queue.push(head);
    loadAndPlayCurrent();
    renderSlides();
  }
  function playPrev(){
    // move last to front
    const last = queue.pop();
    queue.unshift(last);
    loadAndPlayCurrent();
    renderSlides();
  }

  // Load and auto-play head
  function loadAndPlayCurrent(){
    loadCurrent();
    // small delay to ensure metadata loaded if needed, but play anyway
    setTimeout(()=>{ playCurrent(); }, 60);
  }

  // Repeat toggle UI
  function setRepeatUI(){
    repeatBtn.innerHTML = '';
    if(repeatMode === 'none'){
      repeatBtn.innerHTML = '<i class="ri-repeat-2-line"></i>';
      repeatBtn.title = 'Repeat: none';
      repeatBtn.style.opacity = '0.5';
    } else if(repeatMode === 'one'){
      repeatBtn.innerHTML = '<i class="ri-repeat-2-fill"></i><sup style="color:#fff;font-size:15px;position:relative;left:-19px;top:6px">1</sup>';
      repeatBtn.title = 'Repeat: one';
      repeatBtn.style.opacity = '1';
    } else {
      repeatBtn.innerHTML = '<i class="ri-repeat-2-fill"></i>';
      repeatBtn.title = 'Repeat: all';
      repeatBtn.style.opacity = '1';
    }
  }

  // Shuffle toggle
  function toggleShuffle(){
    isShuffle = !isShuffle;
    if(isShuffle){
      // keep head fixed, shuffle rest
      const head = queue.shift();
      // shuffle queue array
      for(let i = queue.length -1; i > 0; i--){
        const j = Math.floor(Math.random() * (i+1));
        [queue[i], queue[j]] = [queue[j], queue[i]];
      }
      queue.unshift(head);
      shuffleBtn.style.opacity = '1';
      shuffleBtn.title = 'Shuffle: ON';
    } else {
      // turn off: restore natural order of songs with current head preserved
      const head = queue[0];
      queue = songs.map(s => s.id);
      while(queue[0] !== head) queue.push(queue.shift());
      shuffleBtn.style.opacity = '0.4';
      shuffleBtn.title = 'Shuffle: OFF';
    }
    renderSlides();
  }

  // Favorite toggle
  function toggleFavorite(){
    const id = currentSongId;
    if(favorites.includes(id)){
      favorites = favorites.filter(x=>x!==id);
    } else {
      favorites.push(id);
    }
    saveFavorites();
    updatePlayerUIForId(id);
  }

  // Progress updates
  let progressInterval = null;
  function startProgressUpdater(){
    if(progressInterval) return;
    progressInterval = setInterval(updateProgress, 250);
  }
  function stopProgressUpdater(){ if(progressInterval){ clearInterval(progressInterval); progressInterval = null; } }
  function updateProgress(){
    const cur = audio.currentTime || 0;
    const dur = audio.duration || 0;
    currentTimeEl.textContent = formatTime(cur);
    totalTimeEl.textContent = formatTime(dur);
    const pct = dur ? (cur/dur)*100 : 0;
    progressFill.style.width = `${pct}%`;
  }

  // Seek on click
  function onProgressClick(e){
    const rect = progressEl.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, x / rect.width));
    if(!isNaN(audio.duration)) audio.currentTime = pct * audio.duration;
    updateProgress();
  }

  // When audio ends:
  audio.addEventListener('ended', () => {
    if(repeatMode === 'one'){
      audio.currentTime = 0;
      playCurrent();
      return;
    }
    if(repeatMode === 'all'){
      // just rotate to next and play
      const head = queue.shift();
      queue.push(head);
      loadAndPlayCurrent();
      renderSlides();
      return;
    }
    // repeat none -> play next until loop naturally (we'll rotate)
    const head = queue.shift();
    queue.push(head);
    // if we've come back to the same head after a full loop, we'll still continue playing
    loadAndPlayCurrent();
    renderSlides();
  });

  // Attach events
  function attachEvents(){
    // slides
    slideEls.forEach(sl => {
      sl.style.cursor = 'pointer';
      sl.addEventListener('click', onSlideClick);
    });

    // search
    if(searchIcon) searchIcon.addEventListener('click', () => {
      const q = (searchInput.value || '').trim().toLowerCase();
      if(!q) return;
      const found = songs.find(s => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q));
      if(found){
        promoteSongToHead(found.id);
        loadAndPlayCurrent();
        renderSlides();
      } else {
        // visual shake
        searchInput.style.animation = 'searchShake 0.4s';
        setTimeout(()=> searchInput.style.animation = '', 450);
      }
    });
    if(searchInput) searchInput.addEventListener('keydown', (e) => { if(e.key === 'Enter') searchIcon.click(); });

    // progress
    progressEl.addEventListener('click', onProgressClick);

    // controls
    if(backBtn) backBtn.addEventListener('click', playPrev);
    if(forwardBtn) forwardBtn.addEventListener('click', playNext);
    if(playBtn) playBtn.addEventListener('click', togglePlayPause);
    if(shuffleBtn) shuffleBtn.addEventListener('click', toggleShuffle);
    if(repeatBtn) repeatBtn.addEventListener('click', () => {
      if(repeatMode === 'none') repeatMode = 'one';
      else if(repeatMode === 'one') repeatMode = 'all';
      else repeatMode = 'none';
      setRepeatUI();
    });
    if(favBtn) favBtn.addEventListener('click', toggleFavorite);

    // keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if(e.code === 'Space'){
        e.preventDefault();
        togglePlayPause();
      } else if(e.code === 'ArrowRight'){
        playNext();
      } else if(e.code === 'ArrowLeft'){
        playPrev();
      }
    });

    // make icon-divs keyboard-accessible & clickable via Enter:
    [shuffleBtn, repeatBtn, queueBtn, backBtn, forwardBtn, favBtn].forEach(el=>{
      if(!el) return;
      el.setAttribute('tabindex','0');
      el.setAttribute('role','button');
      el.addEventListener('keydown', (e)=>{ if(e.key === 'Enter' || e.key === ' ') el.click(); });
      el.style.cursor = 'pointer';
    });

    // animation keyframe injection for search shake
    const s = document.createElement('style');
    s.innerHTML = `@keyframes searchShake { 0%{transform:translateX(0)} 25%{transform:translateX(-6px)} 50%{transform:translateX(6px)} 75%{transform:translateX(-4px)} 100%{transform:translateX(0)} }`;
    document.head.appendChild(s);
  }

  // Init
  function init(){
    // ensure progressEl has relative position (done earlier)
    // load favorites from storage (already)
    // set initial UI
    loadCurrent();
    renderSlides();
    setRepeatUI();
    shuffleBtn && (shuffleBtn.style.opacity = '0.7');
    attachEvents();
    // small highlight for active slide (CSS-less approach)
    const style = document.createElement('style');
    style.innerHTML = `.slide-container .slides.active-upcoming{ box-shadow:0 0 8px 2px rgb(0,0,0);z-index:3;opacity:1; transform: translateY(-10px) scale(1);
    transition: all 260ms ease; }`;
    document.head.appendChild(style);
    updatePlayerUIForId(currentSongId);
    updateProgress();
  }

  // run
  init();

})();