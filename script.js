document.documentElement.classList.add("js");

(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var COLORS = ["#FF3E8A","#FF6B35","#FFC700","#5FCB00","#00B7FF","#7C3AED","#FF4757"];
  function rand(a,b){ return a + Math.random()*(b-a); }
  function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

  /* ---------- hero letters ---------- */
  var nameEl = document.getElementById("heroName");
  "CHECHÉ!".split("").forEach(function(ch){
    var s = document.createElement("span");
    s.className = "letter"; s.textContent = ch; s.setAttribute("aria-hidden","true");
    s.addEventListener("click", function(){
      s.classList.remove("pop"); void s.offsetWidth; s.classList.add("pop");
      var r = s.getBoundingClientRect();
      burst(r.left + r.width/2, r.top + r.height/2, 26);
      pop(520 + Math.random()*420);
    });
    nameEl.appendChild(s);
  });

  /* ---------- marquees ---------- */
  function fillMarquee(id, words){
    var track = document.getElementById(id), html = "";
    for (var r = 0; r < 2; r++){
      words.forEach(function(w){
        html += "<span>" + w + ' <span class="s">★</span></span>';
      });
    }
    track.innerHTML = html;
  }
  fillMarquee("mq1", ["Obrigado, Cheché","Professor Chester","Unibes","Gratidão infinita","Nota 10/10","Lenda oficial"]);
  fillMarquee("mq2", ["Paciência nível chefão","Faz a ficha cair","Erro vira aprendizado","Energia que contagia","Cheché para sempre"]);

  /* ---------- confetti engine ---------- */
  var canvas = document.getElementById("confettiCanvas");
  var ctx = canvas.getContext("2d");
  var parts = [], rafId = null;
  function sizeCanvas(){
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  sizeCanvas();
  window.addEventListener("resize", sizeCanvas);

  function spawn(x, y, vx, vy){
    parts.push({
      x:x, y:y, vx:vx, vy:vy,
      w:rand(6,12), h:rand(8,16),
      rot:rand(0,Math.PI*2), vr:rand(-.25,.25),
      color:pick(COLORS), shape:Math.random()<.28 ? "circle" : "rect",
      life:1, decay:rand(.006,.012)
    });
  }
  function burst(x, y, n){
    if (reduced) n = Math.min(n, 12);
    for (var i = 0; i < n; i++){
      var a = rand(0, Math.PI*2), sp = rand(2.5, 11);
      spawn(x, y, Math.cos(a)*sp, Math.sin(a)*sp - 4.5);
    }
    runConfetti();
  }
  function rain(n){
    if (reduced) n = Math.min(n, 30);
    for (var i = 0; i < n; i++){
      spawn(rand(0, window.innerWidth), rand(-window.innerHeight*.35, -10), rand(-1.6,1.6), rand(1.5,4));
    }
    runConfetti();
  }
  function runConfetti(){
    if (rafId) return;
    function frame(){
      ctx.clearRect(0,0,window.innerWidth,window.innerHeight);
      parts = parts.filter(function(p){ return p.life > 0 && p.y < window.innerHeight + 40; });
      parts.forEach(function(p){
        p.vy += .22; p.vx *= .99; p.vy *= .995;
        p.x += p.vx + Math.sin(p.rot*3)*.8; p.y += p.vy;
        p.rot += p.vr; p.life -= p.decay;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = p.color;
        if (p.shape === "circle"){
          ctx.beginPath(); ctx.arc(0,0,p.w/2,0,Math.PI*2); ctx.fill();
        } else {
          ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h * Math.abs(Math.sin(p.rot*2)) + 1.5);
        }
        ctx.restore();
      });
      if (parts.length){ rafId = requestAnimationFrame(frame); }
      else { rafId = null; ctx.clearRect(0,0,window.innerWidth,window.innerHeight); }
    }
    rafId = requestAnimationFrame(frame);
  }

  /* ---------- sound (synth pop) ---------- */
  var soundOn = true, audioCtx = null;
  function pop(freq){
    if (!soundOn) return;
    try{
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(freq || 620, audioCtx.currentTime);
      o.frequency.exponentialRampToValueAtTime((freq || 620) * 1.9, audioCtx.currentTime + .12);
      g.gain.setValueAtTime(.14, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + .16);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + .17);
    }catch(e){ /* sem som, sem drama */ }
  }
  function fanfare(){
    [523,659,784,1047].forEach(function(f,i){ setTimeout(function(){ pop(f); }, i*110); });
  }

  /* ---------- toast ---------- */
  var toastEl = document.getElementById("toast"), toastTimer = null;
  function toast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove("show"); }, 3200);
  }

  /* ---------- stickers ---------- */
  document.querySelectorAll(".sticker").forEach(function(st){
    st.addEventListener("click", function(){
      var r = st.getBoundingClientRect();
      burst(r.left + r.width/2, r.top + r.height/2, 22);
      pop(700 + Math.random()*300);
      toast(st.getAttribute("data-toast"));
    });
  });

  /* ---------- hero / final confetti buttons ---------- */
  document.getElementById("confettiBtn").addEventListener("click", function(e){
    burst(e.clientX || window.innerWidth/2, e.clientY || 300, 130);
    setTimeout(function(){ rain(90); }, 180);
    fanfare();
    toast("Confete liberado em homenagem ao Cheché! ★");
  });
  document.getElementById("finalConfetti").addEventListener("click", function(){
    rain(220);
    setTimeout(function(){ burst(window.innerWidth*.25, window.innerHeight*.6, 90); }, 250);
    setTimeout(function(){ burst(window.innerWidth*.75, window.innerHeight*.6, 90); }, 450);
    fanfare();
    toast("OBRIGADO POR TUDO, CHECHÉ! ★★★");
  });

  /* ---------- nav tools: som / festa / tema ---------- */
  var soundBtn = document.getElementById("soundBtn");
  soundBtn.addEventListener("click", function(){
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? "♪" : "∅";
    toast(soundOn ? "Som ligado. Pop, pop, pop!" : "Som desligado. Silêncio respeitoso.");
    if (soundOn) pop(760);
  });
  document.getElementById("partyBtn").addEventListener("click", function(){
    var on = document.body.classList.toggle("party");
    if (on){ rain(160); fanfare(); toast("MODO FESTA ATIVADO! O Cheché merece."); }
    else toast("Modo festa desligado. A gratidão continua.");
  });
  document.getElementById("themeBtn").addEventListener("click", function(){
    var root = document.documentElement;
    var isDark = root.getAttribute("data-theme") === "dark" ||
      (!root.getAttribute("data-theme") && window.matchMedia("(prefers-color-scheme: dark)").matches);
    root.setAttribute("data-theme", isDark ? "light" : "dark");
    pop(isDark ? 880 : 440);
    toast(isDark ? "Tema claro: energia de manhã de aula." : "Tema escuro: modo cinema da gratidão.");
  });

  /* ---------- reveal on scroll (com fallback visível) ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  function checkReveals(){
    revealEls = revealEls.filter(function(el){
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 1.08 && r.bottom > -80){
        el.classList.add("in");
        return false;
      }
      return true;
    });
    return revealEls.length;
  }
  if ("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: .08, rootMargin: "0px 0px 12% 0px" });
    revealEls.forEach(function(el){ io.observe(el); });
  }
  checkReveals();
  window.addEventListener("scroll", checkReveals, { passive: true });
  window.addEventListener("resize", checkReveals);
  var revealPoll = setInterval(function(){
    if (!checkReveals()) clearInterval(revealPoll);
  }, 700);
  /* garantia final: nada fica invisível para sempre */
  setTimeout(function(){
    document.querySelectorAll(".reveal:not(.in)").forEach(function(el){
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 1.6) el.classList.add("in");
    });
  }, 4000);

  /* ---------- animated counters ---------- */
  var counterIO = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if (!en.isIntersecting) return;
      counterIO.unobserve(en.target);
      var target = parseInt(en.target.getAttribute("data-count"), 10);
      if (reduced || target === 0){ en.target.textContent = target; return; }
      var start = null;
      function step(ts){
        if (!start) start = ts;
        var p = Math.min((ts - start) / 1400, 1);
        en.target.textContent = Math.round(target * (1 - Math.pow(1-p, 3)));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: .6 });
  document.querySelectorAll("[data-count]").forEach(function(el){ counterIO.observe(el); });

  /* ---------- 3D tilt ---------- */
  if (finePointer && !reduced){
    document.querySelectorAll(".tilt").forEach(function(card){
      card.addEventListener("pointermove", function(e){
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - .5;
        var py = (e.clientY - r.top) / r.height - .5;
        card.style.transform = "perspective(900px) rotateY(" + (px*9) + "deg) rotateX(" + (-py*9) + "deg) translateY(-5px)";
      });
      card.addEventListener("pointerleave", function(){
        card.style.transition = "transform .6s cubic-bezier(.34,1.56,.64,1)";
        card.style.transform = "";
        setTimeout(function(){ card.style.transition = ""; }, 620);
      });
    });

    /* magnetic buttons */
    document.querySelectorAll(".magnetic").forEach(function(btn){
      btn.addEventListener("pointermove", function(e){
        var r = btn.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width/2);
        var dy = e.clientY - (r.top + r.height/2);
        btn.style.translate = (dx*.18) + "px " + (dy*.28) + "px";
      });
      btn.addEventListener("pointerleave", function(){ btn.style.translate = ""; });
    });

    /* cursor glow */
    var glow = document.getElementById("cursorGlow");
    window.addEventListener("pointermove", function(e){
      glow.classList.add("on");
      glow.style.left = e.clientX + "px";
      glow.style.top = e.clientY + "px";
    }, { passive: true });
  }

  /* ---------- scroll: progress bar + timeline fill ---------- */
  var progressBar = document.getElementById("progressBar");
  var timeline = document.getElementById("timeline");
  var timelineFill = document.getElementById("timelineFill");
  function onScroll(){
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    progressBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    if (timeline){
      var r = timeline.getBoundingClientRect();
      var p = (window.innerHeight * .72 - r.top) / r.height;
      p = Math.max(0, Math.min(1, p));
      timelineFill.style.height = (p * 100) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- legend cards: stamp collection ---------- */
  var stamped = 0, totalCards = document.querySelectorAll(".card").length;
  var cardsHint = document.getElementById("cardsHint");
  function stampCard(card, x, y){
    if (card.classList.contains("approved")){
      burst(x, y, 16); pop(500);
      toast("Esse poder já foi carimbado. Lenda confirmada duas vezes.");
      return;
    }
    card.classList.add("approved");
    stamped++;
    burst(x, y, 42); pop(660 + stamped*90);
    if (stamped === totalCards){
      cardsHint.textContent = "coleção completa: 4 de 4 — CHECHÉ 100% LENDÁRIO ★";
      rain(170); fanfare();
      toast("Todos os poderes carimbados! O Cheché é oficialmente uma lenda.");
    } else {
      cardsHint.textContent = "carimbos coletados: " + stamped + " de " + totalCards + " — continua, tá quase";
    }
  }
  document.querySelectorAll(".card").forEach(function(card){
    card.addEventListener("click", function(e){
      stampCard(card, e.clientX, e.clientY);
    });
    card.addEventListener("keydown", function(e){
      if (e.key === "Enter" || e.key === " "){
        e.preventDefault();
        var r = card.getBoundingClientRect();
        stampCard(card, r.left + r.width/2, r.top + r.height/2);
      }
    });
  });

  /* ---------- big gratitude button ---------- */
  var clicks = 0, combo = 0, bestCombo = 0, comboTimer = null;
  var bigBtn = document.getElementById("bigBtn");
  var clickCount = document.getElementById("clickCount");
  var levelLabel = document.getElementById("levelLabel");
  var bestComboEl = document.getElementById("bestCombo");
  var comboBar = document.getElementById("comboBar");
  var clickMsg = document.getElementById("clickMsg");
  var msgs = [
    [1,   "Isso! Primeiro obrigado entregue."],
    [5,   "Cinco obrigados. O Cheché já tá sorrindo."],
    [10,  "Dez! Isso aqui virou salva de palmas digital."],
    [20,  "Vinte obrigados. Nível de gratidão: alto."],
    [35,  "Trinta e cinco! O botão tá ficando emocionado."],
    [50,  "CINQUENTA! Isso já é uma homenagem dentro da homenagem."],
    [75,  "Setenta e cinco… o Cheché merece cada um."],
    [100, "CEM OBRIGADOS! Você zerou a gratidão, campeão."],
    [150, "150?! Tá bom, isso virou patrimônio da Unibes."],
    [200, "200 obrigados. Lenda homenageada em nível máximo."]
  ];
  function decayCombo(){
    clearTimeout(comboTimer);
    comboTimer = setTimeout(function(){
      var iv = setInterval(function(){
        combo = Math.max(0, combo - 2);
        comboBar.style.width = Math.min(combo * 2.4, 100) + "%";
        if (combo === 0) clearInterval(iv);
      }, 60);
    }, 1400);
  }
  bigBtn.addEventListener("click", function(e){
    clicks++; combo++;
    if (combo > bestCombo){ bestCombo = combo; bestComboEl.textContent = bestCombo; }
    clickCount.textContent = clicks;
    var level = Math.floor(clicks / 15) + 1;
    if (levelLabel.textContent !== String(level)){
      levelLabel.textContent = level;
      toast("Nível " + level + " de gratidão alcançado! ★");
      burst(e.clientX, e.clientY, 70);
    }
    comboBar.style.width = Math.min(combo * 2.4, 100) + "%";
    decayCombo();
    pop(480 + Math.min(combo, 30) * 16);
    bigBtn.classList.add("pressed");
    setTimeout(function(){ bigBtn.classList.remove("pressed"); }, 130);

    var plus = document.createElement("span");
    plus.className = "float-plus";
    plus.textContent = combo >= 10 ? "+" + combo + " combo!" : "+1 obrigado";
    plus.style.left = (e.clientX - 30 + rand(-24, 24)) + "px";
    plus.style.top = (e.clientY - 14) + "px";
    plus.style.color = pick(COLORS);
    document.body.appendChild(plus);
    setTimeout(function(){ plus.remove(); }, 1050);

    if (clicks % 25 === 0){ burst(e.clientX, e.clientY, 110); fanfare(); }
    else if (combo % 8 === 0){ burst(e.clientX, e.clientY, 34); }

    for (var i = msgs.length - 1; i >= 0; i--){
      if (clicks >= msgs[i][0]){ clickMsg.textContent = msgs[i][1]; break; }
    }
  });

  /* ---------- terminal typing ---------- */
  var codeLines = [
    'const professor = "Chester";',
    'const apelido   = "Cheché";',
    'const curso     = "Unibes";',
    '',
    'function agradecer(pessoa) {',
    '  return "Obrigado por tudo, " + pessoa + "! ★";',
    '}',
    '',
    'if (professor === "Chester") {',
    '  console.log(agradecer(apelido));',
    '  // saída: "Obrigado por tudo, Cheché! ★"',
    '}'
  ];
  var fullCode = codeLines.join("\n");
  var termEl = document.getElementById("terminalText");
  var typeTimer = null;
  function typeCode(){
    clearTimeout(typeTimer);
    if (reduced){ termEl.textContent = fullCode; return; }
    var i = 0;
    termEl.textContent = "";
    (function tick(){
      i += 2;
      termEl.textContent = fullCode.slice(0, i);
      if (i < fullCode.length){
        typeTimer = setTimeout(tick, fullCode[i-1] === "\n" ? 190 : 26);
      } else {
        typeTimer = setTimeout(typeCode, 5200);
      }
    })();
  }
  var termIO = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if (en.isIntersecting){ typeCode(); termIO.disconnect(); }
    });
  }, { threshold: .3 });
  termIO.observe(termEl);

  document.getElementById("runBtn").addEventListener("click", function(e){
    typeCode();
    burst(e.clientX, e.clientY, 60);
    fanfare();
    toast('Executado: "Obrigado por tudo, Cheché! ★" — 0 erros, 0 avisos.');
  });


  /* ---------- certificate stamp + copy ---------- */
  var cert = document.getElementById("cert");
  var stampBtn = document.getElementById("stampBtn");
  stampBtn.addEventListener("click", function(e){
    if (cert.classList.contains("stamped")){
      burst(e.clientX, e.clientY, 40); pop(560);
      toast("Já tá carimbado, Cheché. Validade: para sempre.");
      return;
    }
    cert.classList.add("stamped");
    stampBtn.textContent = "Certificado carimbado ★";
    var r = cert.getBoundingClientRect();
    burst(r.left + r.width*.82, r.top + r.height*.82, 90);
    fanfare();
    toast("CARIMBADO! Chester, o Cheché: lenda oficial da Unibes.");
  });

  document.getElementById("copyBtn").addEventListener("click", function(){
    var text = "Professor Chester, o nosso Cheché: obrigado por toda a trajetória que vivemos juntos na Unibes. " +
      "Pela paciência, pelas explicações que faziam a ficha cair e por acreditar na gente em cada passo. " +
      "Você não foi só um professor — foi uma lenda. Obrigado por tudo! ★";
    function done(){ toast("Mensagem copiada! Agora é só enviar pro Cheché."); pop(880); }
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, function(){ fallback(); });
    } else fallback();
    function fallback(){
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try{ document.execCommand("copy"); done(); }
      catch(err){ toast("Não consegui copiar aqui — mas a gratidão tá valendo."); }
      ta.remove();
    }
  });

  /* ---------- easter egg: digitar "cheche" ---------- */
  var typed = "";
  window.addEventListener("keydown", function(e){
    if (e.key && e.key.length === 1){
      typed = (typed + e.key.toLowerCase()).slice(-6);
      if (typed === "cheche"){
        var egg = document.getElementById("easter");
        egg.classList.add("show");
        rain(240); fanfare();
        setTimeout(function(){ egg.classList.remove("show"); }, 3400);
        typed = "";
      }
    }
  });

  /* ---------- boas-vindas ---------- */
  window.addEventListener("load", function(){
    setTimeout(function(){
      burst(window.innerWidth * .22, window.innerHeight * .32, 55);
      burst(window.innerWidth * .78, window.innerHeight * .32, 55);
    }, 450);
  });
})();
