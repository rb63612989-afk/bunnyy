(function(){
  const $=(s,c=document)=>c.querySelector(s);
  const I=window.FriendInteractions;

  window.addEventListener("load",()=>setTimeout(()=>$("#loading").classList.add("hidden"),700));

  function floatingDecor(){
    const decor=$(".floating-decor");
    setInterval(()=>{
      const heart=document.createElement("span");
      heart.className="float-heart"; heart.textContent=["♥","♡","✦","🌸"][Math.floor(Math.random()*4)];
      heart.style.left=Math.random()*100+"%"; heart.style.fontSize=(12+Math.random()*18)+"px";
      heart.style.animationDuration=(7+Math.random()*5)+"s";
      decor.appendChild(heart); setTimeout(()=>heart.remove(),12000);
    },700);
  }

  $("[data-action='angry']").addEventListener("click",(event)=>{
    $(".opening-teddy").style.animation="cry .18s 8";
    $("#angryResponse").innerHTML="NOOOOOOO 😭 I haven't even started apologising!<br><button class='primary' id='chanceButton'>Give me one chance?</button>";
    $("#chanceButton").addEventListener("click",()=>I.goTo(2));
  });
  $("[data-action='accept']").addEventListener("click",(event)=>{
    I.popHearts(event.clientX,event.clientY,16); I.goTo(2);
  });

  $("#kissTeddy").addEventListener("click",(event)=>{
    I.popHearts(event.clientX,event.clientY,24); I.confetti(35);
    $("#teddyReaction").textContent="I'm sowwwyyyy! You are my favourite human and I love youuu, psychooo! 💗";
  });
  $("#sorryTeddy").addEventListener("click",(event)=>{
    I.popHearts(event.clientX,event.clientY,12);
  });

  $("#bestieBadge").addEventListener("click",(event)=>{
    const revealed=$("#badgeReveal").classList.toggle("open");
    event.currentTarget.setAttribute("aria-expanded",String(revealed));
    if(revealed)I.confetti(45);
  });

  document.querySelectorAll("[data-forgive]").forEach(button=>button.addEventListener("click",()=>{
    const responses={
      yes:"Okay okayyy, I understand. But I'm still sending you a hug.",
      little:"THAT'S PROGRESSSS! Here's a chocolate. 🍫",
      no:"YAYYYYY! MY FAVOURITE HUMAN IS SMILING AGAIN! 💗"
    };
    $("#forgiveResponse").textContent=responses[button.dataset.forgive];
    if(button.dataset.forgive==="no"){I.confetti(55)}
  }));

  let holdStart=null, holdFrame=null, hugComplete=false;
  const hug=$("#hugButton"), progress=$("#hugProgress");
  let hugAudioContext=null;
  let musicAudioContext=null,musicTimer=null,musicStep=0;
  const melody=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46];
  function playMelodyNote(){
    if(!musicAudioContext)return;
    const now=musicAudioContext.currentTime,frequency=melody[musicStep%melody.length];
    musicStep++;
    const oscillator=musicAudioContext.createOscillator(),gain=musicAudioContext.createGain();
    oscillator.type="sine";oscillator.frequency.setValueAtTime(frequency,now);
    gain.gain.setValueAtTime(.001,now);gain.gain.exponentialRampToValueAtTime(.035,now+.04);gain.gain.exponentialRampToValueAtTime(.001,now+.58);
    oscillator.connect(gain);gain.connect(musicAudioContext.destination);oscillator.start(now);oscillator.stop(now+.6);
  }
  function toggleMelody(){
    if(musicTimer!==null){
      clearInterval(musicTimer);musicTimer=null;musicAudioContext.suspend();
      $("#musicToggle").textContent="♫";$("#musicToggle").title="Play the soft melody";$("#musicToggle").setAttribute("aria-label","Play soft melody");
      return;
    }
    const AudioContext=window.AudioContext||window.webkitAudioContext;
    if(!AudioContext){showToast("This browser doesn't support the soft melody.");return}
    if(!musicAudioContext)musicAudioContext=new AudioContext();
    musicAudioContext.resume().then(()=>{
      playMelodyNote();musicTimer=setInterval(playMelodyNote,680);
      $("#musicToggle").textContent="♪";$("#musicToggle").title="Pause the soft melody";$("#musicToggle").setAttribute("aria-label","Pause soft melody");
    }).catch(()=>showToast("Tap the music button again to start the melody."));
  }
  function prepareHugSound(){
    const AudioContext=window.AudioContext||window.webkitAudioContext;
    if(!AudioContext)return;
    if(!hugAudioContext)hugAudioContext=new AudioContext();
    if(hugAudioContext.state==="suspended")hugAudioContext.resume().catch(()=>{});
  }
  function playHugSound(){
    if(!hugAudioContext)return;
    const now=hugAudioContext.currentTime;
    [659.25,783.99,987.77].forEach((frequency,index)=>{
      const start=now+index*.13;
      const oscillator=hugAudioContext.createOscillator();
      const gain=hugAudioContext.createGain();
      oscillator.type="sine";
      oscillator.frequency.setValueAtTime(frequency,start);
      gain.gain.setValueAtTime(.001,start);
      gain.gain.exponentialRampToValueAtTime(.1,start+.03);
      gain.gain.exponentialRampToValueAtTime(.001,start+.48);
      oscillator.connect(gain);gain.connect(hugAudioContext.destination);
      oscillator.start(start);oscillator.stop(start+.5);
    });
  }
  function beginHug(){
    prepareHugSound(); holdStart=performance.now(); hugComplete=false;
    hug.classList.remove("hugging"); $("#hugResponse").textContent="";
    $("#hugPhotoWrap").hidden=true; $("#hugLabel").textContent="PRESS AND HOLD FOR 3 SECONDS";
    hug.setAttribute("aria-label","Press and hold for three seconds to receive a hug");
    (holdFrame=()=>{holdHug()})();
  }
  function holdHug(){
    if(!holdStart)return;
    const elapsed=performance.now()-holdStart;
    const pct=Math.min(100,elapsed/30);
    progress.style.height=pct+"%";
    if(elapsed>=3000){completeHug();return}
    holdFrame=requestAnimationFrame(holdHug);
  }
  function stopHug(){
    if(hugComplete)return;
    holdStart=null; cancelAnimationFrame(holdFrame); progress.style.height="0";
  }
  function completeHug(){
    if(hugComplete)return; hugComplete=true; holdStart=null;
    progress.style.height="100%"; hug.classList.add("hugging");
    $("#hugLabel").textContent="HUG SUCCESSFULLY DELIVERED. NO REFUNDS.";
    hug.setAttribute("aria-label","Hug delivered. Press and hold to receive another.");
    $("#hugPhotoWrap").hidden=false;
    $("#hugResponse").textContent="HUG SUCCESSFULLY DELIVERED. NO REFUNDS. 💗";
    for(let i=0;i<56;i++)I.popHearts(Math.random()*innerWidth,Math.random()*innerHeight,1);
    I.confetti(70);playHugSound();
  }
  hug.addEventListener("pointerdown",e=>{hug.setPointerCapture?.(e.pointerId);beginHug()});
  hug.addEventListener("pointerup",stopHug); hug.addEventListener("pointerleave",stopHug); hug.addEventListener("pointercancel",stopHug);

  $("#giftBox").addEventListener("click",(event)=>{
    event.currentTarget.classList.add("open"); $("#finalSurprise").classList.add("open");
    I.popHearts(innerWidth/2,innerHeight/2,35); I.confetti(100);
  });
  $("#sendAnotherHug").addEventListener("click",()=>I.goTo(7));
  $("#replayStory").addEventListener("click",()=>I.goTo(1));
  $("#secretHeart").addEventListener("click",()=>showToast(window.SITE_CONFIG.secretNote));

  function showToast(message){
    const toast=$("#loveToast"); toast.textContent=message; toast.classList.add("show");
    clearTimeout(showToast.timer); showToast.timer=setTimeout(()=>toast.classList.remove("show"),3500);
  }
  $("#randomLove").addEventListener("click",()=>{
    const messages=window.SITE_CONFIG.loveMessages;
    showToast(messages[Math.floor(Math.random()*messages.length)]);
  });
  $("#musicToggle").addEventListener("click",toggleMelody);

  document.addEventListener("pointermove",(event)=>{
    if(matchMedia("(pointer:fine)").matches && Math.random()<0.08){
      I.popHearts(event.clientX,event.clientY,1);
    }
  });

  I.init(); floatingDecor();
})();
