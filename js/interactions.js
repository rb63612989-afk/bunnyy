window.FriendInteractions = (() => {
  const state = { current: 1, reasonCount: 0 };
  const $ = (selector, scope=document) => scope.querySelector(selector);
  const $$ = (selector, scope=document) => [...scope.querySelectorAll(selector)];

  function confetti(count=70) {
    const holder = $("#confetti");
    holder.innerHTML = "";
    for (let i=0;i<count;i++) {
      const piece=document.createElement("i");
      piece.style.left=Math.random()*100+"%";
      piece.style.background=["#ff91b8","#ffd0df","#d9c8ff","#ffc8a8"][i%4];
      piece.style.animationDelay=(Math.random()*0.8)+"s";
      holder.appendChild(piece);
    }
    setTimeout(()=>holder.innerHTML="",2800);
  }

  function popHearts(x, y, amount=12) {
    for(let i=0;i<amount;i++){
      const heart=document.createElement("span");
      heart.textContent=["♥","♡","💗","✨"][i%4];
      heart.style.cssText=`position:fixed;z-index:300;left:${x}px;top:${y}px;color:#ff91b8;font-size:${14+Math.random()*20}px;pointer-events:none;animation:heartPop 1.2s ease-out forwards;transform:translate(-50%,0)`;
      heart.style.marginLeft=(Math.random()*120-60)+"px";
      document.body.appendChild(heart); setTimeout(()=>heart.remove(),1300);
    }
  }

  function initNavigation() {
    const dots=$$(".nav-dot");
    dots.forEach(dot=>dot.addEventListener("click",()=>goTo(Number(dot.dataset.go))));
  }

  function goTo(number) {
    number=Math.max(1,Math.min($$(".chapter").length,Number(number)));
    $$(".chapter").forEach(ch=>ch.classList.toggle("active",Number(ch.dataset.chapter)==number));
    $$(".nav-dot").forEach(dot=>dot.classList.toggle("active",Number(dot.dataset.go)==number));
    state.current=number;
    $("#previousChapter").disabled=number===1;
    $("#nextChapter").textContent=number===$$(".chapter").length?"Back to start ↺":"Next chapter →";
    document.querySelector("#story").scrollIntoView({block:"start"});
  }

  function initReasons() {
    const grid=$("#reasonGrid");
    window.SITE_CONFIG.reasons.forEach((reason,index)=>{
      const card=document.createElement("button");
      card.className="reason-card";
      card.setAttribute("aria-label","Open reason "+(index+1));
      card.innerHTML=`<span class="front">♥ ${index+1}</span><span class="back">${reason}</span>`;
      card.addEventListener("click",()=>{
        if(!card.classList.contains("flipped")){
          card.classList.add("flipped"); state.reasonCount++;
          popHearts(innerWidth/2,innerHeight/2,4);
        }
        if(state.reasonCount===window.SITE_CONFIG.reasons.length){
          $("#reasonUnlock").textContent="ONLY FIVE REASONS? I COULD MAKE A WHOLE ENCYCLOPEDIA ABOUT YOU. 😭💗";
          confetti();
        }
      });
      grid.appendChild(card);
    });
  }

  function initRecipe() {
    const grid=$("#recipeIngredients");
    const reset=$("#recipeReset");
    const selected=new Set();
    window.SITE_CONFIG.recipeIngredients.forEach((ingredient,index)=>{
      const button=document.createElement("button");
      button.type="button";
      button.className="recipe-ingredient";
      button.textContent=ingredient;
      button.setAttribute("aria-pressed","false");
      button.addEventListener("click",()=>{
        if(selected.size>=3)return;
        selected.add(index);
        button.classList.add("selected");
        button.setAttribute("aria-pressed","true");
        if(selected.size===3){
          const chosen=[...selected].map(item=>window.SITE_CONFIG.recipeIngredients[item]);
          $("#recipeResult").textContent=`Our recipe: ${chosen.join(" + ")} = one completely irreplaceable bestie bond. 💗`;
          $$(".recipe-ingredient",grid).forEach(item=>{item.disabled=!item.classList.contains("selected")});
          reset.hidden=false;
          confetti(35);
        }
      });
      grid.appendChild(button);
    });
    reset.addEventListener("click",()=>{
      selected.clear();
      $$(".recipe-ingredient",grid).forEach(button=>{
        button.disabled=false;
        button.classList.remove("selected");
        button.setAttribute("aria-pressed","false");
      });
      $("#recipeResult").textContent="Choose three little ingredients to mix.";
      reset.hidden=true;
    });
  }

  function init() {
    const chapterCount=$$(".chapter").length;
    for(let i=2;i<=chapterCount;i++){
      const dot=document.createElement("button");
      dot.className="nav-dot"; dot.dataset.go=i; dot.textContent=i; dot.setAttribute("aria-label","Chapter "+i);
      $(".chapter-nav").appendChild(dot);
    }
    initNavigation(); initReasons(); initRecipe();
    $("#previousChapter").addEventListener("click",()=>goTo(state.current-1));
    $("#nextChapter").addEventListener("click",()=>goTo(state.current===$$(".chapter").length?1:state.current+1));
    goTo(1);
  }
  return {init,goTo,confetti,popHearts,state};
})();
