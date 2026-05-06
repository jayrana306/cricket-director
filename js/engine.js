// ===== ENGINE.JS - Game State & Logic =====

let G={screen:'home',playerName:'',teamId:'',teams:{},players:{},schedule:[],matchDay:0,standings:{},pstats:{},news:[],form:{},matchState:null,playingXI:{},captains:{},season:'league',playoffMatches:[],champion:null,achievements:{},_ss:1,_sn:'',_st:'',sqFilter:'ALL',sqView:'lineup',sqSwap:null,subPool:[],sqSort:'runs',sqSortDir:-1,statTab:'batsmen',statSort:'runs',statSortDir:-1};

// Stat helpers
function defPS(){return{inn:0,no:0,runs:0,balls:0,fours:0,sixes:0,hs:0,fifties:0,hundreds:0,binn:0,overs:0,bowlBalls:0,runsCon:0,wkts:0,bestW:0,bestR:999,fourWH:0,threeWH:0,recent:[],recentWkts:[],form:0,personality:null,feedbackShield:false};}
function getPS(pid){if(!G.pstats)G.pstats={};if(!G.pstats[pid])G.pstats[pid]=defPS();return G.pstats[pid];}
function batAvg(s){const d=s.inn-s.no;return d>0?+(s.runs/d).toFixed(1):s.runs>0?999:0;}
function batSR(s){return s.balls>0?+((s.runs/s.balls)*100).toFixed(1):0;}
function bowlEco(s){const ov=s.overs+(s.bowlBalls%6)/6;return ov>0?+(s.runsCon/ov).toFixed(1):0;}
function bowlAvg(s){return s.wkts>0?+(s.runsCon/s.wkts).toFixed(1):'-';}
function bestFig(s){return s.binn>0&&s.bestW>0?s.bestW+'/'+s.bestR:'-';}

// Match stats collection
function collectMatchStats(ms){
  [ms.bf,ms.bowlF].forEach(tid=>{
    const sc=ms.sc[tid];if(!sc)return;
    sc.bm.forEach(bm=>{
      if(bm.b===0&&bm.r===0&&!bm.out)return;
      const s=getPS(bm.id);s.inn++;if(!bm.out)s.no++;s.runs+=bm.r;s.balls+=bm.b;s.fours+=bm.f;s.sixes+=bm.s;
      if(bm.r>s.hs)s.hs=bm.r;if(bm.r>=100)s.hundreds++;else if(bm.r>=50)s.fifties++;
      if(!s.recent)s.recent=[];s.recent.push(bm.r);if(s.recent.length>5)s.recent.shift();
    });
    sc.bw.forEach(bw=>{
      if(bw.b===0&&bw.o===0)return;
      const s=getPS(bw.id);s.binn++;s.overs+=bw.o;s.bowlBalls+=bw.b%6;
      if(s.bowlBalls>=6){s.overs++;s.bowlBalls-=6;}
      s.runsCon+=bw.r;s.wkts+=bw.w;
      if(bw.w>s.bestW||(bw.w===s.bestW&&bw.r<s.bestR)){s.bestW=bw.w;s.bestR=bw.r;}
      if(bw.w>=4)s.fourWH++;if(bw.w>=3)s.threeWH++;
      if(!s.recentWkts)s.recentWkts=[];s.recentWkts.push(bw.w);if(s.recentWkts.length>5)s.recentWkts.shift();
    });
  });
  [ms.hid,ms.aid].forEach(function(tid){var sc=ms.sc[tid];if(!sc)return;sc.bm.forEach(function(bm){updateForm(bm.id,ms,tid);});sc.bw.forEach(function(bw){if(bw.o>0||bw.b>0)updateForm(bw.id,ms,tid);});});
  [ms.hid,ms.aid].forEach(function(tid){var xi=G.playingXI[tid]||[];G.players[tid].forEach(function(p){if(!xi.includes(p.id)){var s=getPS(p.id);if(s.form>0)s.form--;else if(s.form<0)s.form++;}});});
}

// News generation
function genNews(ms,wid,lid){
  var wt=gt(wid).short,lt=gt(lid).short,wn=gt(wid).name,ln=gt(lid).name;
  var sc1=ms.sc[ms.bf],sc2=ms.sc[ms.bowlF];
  var allBat=sc1.bm.concat(sc2.bm).filter(function(b){return b.b>0;}).sort(function(a,b){return b.r-a.r;});
  var top=allBat[0];var top2=allBat[1];var top3=allBat[2];
  var allBwl=sc1.bw.concat(sc2.bw).filter(function(b){return b.w>0;}).sort(function(a,b){return b.w-a.w||a.r-b.r;});
  var topBwl=allBwl[0];var topBwl2=allBwl[1];
  var margin=ms.res.match(/(\d+) wicket/)||ms.res.match(/(\d+) run/);
  var mg=margin?parseInt(margin[1]):0;var byWkts=ms.res.includes('wicket');
  var icons=['🔥','⚡','💥','🏏','🎯','👏','✨','🌟','💪','🚀','🎪','👑','⭐','🔶'];
  var ic=function(){return icons[Math.floor(Math.random()*icons.length)];};
  var headlines=[];
  // CENTURY
  if(top&&top.r>=100){
    var adj=['Sensational','Magnificent','Stunning','Blazing','Imperious','Masterful','Unbelievable','Historic','Breathtaking','Jaw-dropping'];
    var v=['smashes','hammers','slams','blasts','cracks','powers to','storms to'];
    headlines.push(ic()+' '+adj[Math.floor(Math.random()*adj.length)]+' '+top.n+' '+v[Math.floor(Math.random()*v.length)]+' '+top.r+'('+top.b+')! '+wt+' defeat '+lt);
    if(top.s>=5)headlines.push('💥 '+top.n+' hits '+top.s+' sixes in a record-breaking century!');
  }
  // FIFTY
  else if(top&&top.r>=50){
    var adj=['Brilliant','Classy','Match-winning','Explosive','Crucial','Superb','Fearless','Outstanding','Gritty','Determined'];
    var v=['powers','guides','steers','anchors','propels','drives','lifts'];
    headlines.push(ic()+' '+adj[Math.floor(Math.random()*adj.length)]+' '+top.r+'('+top.b+') from '+top.n+' '+v[Math.floor(Math.random()*v.length)]+' '+wt+' to victory');
  }
  // SR-based headlines
  if(top&&top.r>=30&&top.b>0&&(top.r/top.b)*100>200){
    headlines.push(ic()+' '+top.n+' goes berserk! '+top.r+' off just '+top.b+' balls at SR '+((top.r/top.b)*100).toFixed(0));
  }
  // Bowling excellence
  if(topBwl&&topBwl.w>=4){
    var adj=['Devastating','Lethal','Incredible','Fiery','Sensational','Unplayable','Deadly'];
    headlines.push(ic()+' '+adj[Math.floor(Math.random()*adj.length)]+' '+topBwl.w+'/'+topBwl.r+' by '+topBwl.n+'! '+lt+' demolished');
  } else if(topBwl&&topBwl.w>=3){
    var adj=['Crucial','Important','Key','Match-changing','Timely'];
    headlines.push(ic()+' '+topBwl.n+' picks up '+adj[Math.floor(Math.random()*adj.length)].toLowerCase()+' '+topBwl.w+'/'+topBwl.r+' as '+wt+' edge past '+lt);
  }
  // Two bowlers combine
  if(topBwl&&topBwl2&&topBwl.w>=2&&topBwl2.w>=2){
    headlines.push(ic()+' '+topBwl.n+' ('+topBwl.w+'/'+topBwl.r+') & '+topBwl2.n+' ('+topBwl2.w+'/'+topBwl2.r+') combine to wreck '+lt+' lineup');
  }
  // Close finish
  if(byWkts&&mg<=2){
    var adj=['Thriller!','Nail-biter!','Last-ball drama!','Edge-of-seat finish!','Heart-stopping!','What a game!'];
    headlines.push('😱 '+adj[Math.floor(Math.random()*adj.length)]+' '+wt+' scrape home by '+mg+' wicket'+(mg>1?'s':'')+' against '+lt);
  } else if(!byWkts&&mg<=8){
    headlines.push('😱 What a finish! '+wt+' win by just '+mg+' run'+(mg>1?'s':'')+' against '+lt);
  }
  // Dominant win
  if(byWkts&&mg>=8){
    var v=['cruise to','romp to','waltz to','stroll to'];
    headlines.push(ic()+' '+wt+' '+v[Math.floor(Math.random()*v.length)]+' a commanding '+mg+'-wicket win over '+lt);
  } else if(!byWkts&&mg>=60){
    headlines.push(ic()+' Total domination! '+wt+' demolish '+lt+' by '+mg+' runs');
  } else if(!byWkts&&mg>=35){
    headlines.push(ic()+' Comprehensive victory! '+wt+' beat '+lt+' by '+mg+' runs');
  }
  // Six-hitting
  if(top&&top.s>=4){
    var adj=['destructive','explosive','devastating','brutal','fearsome'];
    headlines.push('💥 '+top.n+' launches '+top.s+' sixes in a '+adj[Math.floor(Math.random()*adj.length)]+' '+top.r+'('+top.b+')');
  }
  // Two big scores from same team
  if(top&&top2&&top.r>=35&&top2.r>=35){
    var t1t='',t2t='';
    sc1.bm.forEach(function(b){if(b.n===top.n)t1t=ms.bf;if(b.n===top2.n)t2t=ms.bf;});
    sc2.bm.forEach(function(b){if(b.n===top.n)t1t=ms.bowlF;if(b.n===top2.n)t2t=ms.bowlF;});
    if(t1t===t2t){
      headlines.push(ic()+' Dynamic duo: '+top.n+' ('+top.r+') and '+top2.n+' ('+top2.r+') fire in tandem for '+gt(t1t).short);
    } else {
      headlines.push(ic()+' Battle of the stars: '+top.n+' ('+top.r+') vs '+top2.n+' ('+top2.r+') in an epic clash');
    }
  }
  // Low-scoring thriller
  if(sc1.r+sc2.r<260&&sc1.w+sc2.w>=12){
    headlines.push(ic()+' Bowlers dominate low-scoring thriller as '+wt+' edge '+lt+' in a tense affair');
  }
  // Collapse
  var loser_sc=wid===ms.bf?sc2:sc1;
  if(loser_sc.w>=8&&loser_sc.r<120){
    headlines.push('📉 Batting collapse! '+lt+' bundled out for '+loser_sc.r+' as bowlers run riot');
  }
  // High scoring
  if(sc1.r+sc2.r>=380){
    headlines.push(ic()+' Run-fest! '+sc1.r+' vs '+sc2.r+' as '+wt+' and '+lt+' serve up a T20 classic');
  }
  // Fallback
  if(!headlines.length){
    var gen=[wt+' beat '+lt+' in a competitive encounter',wt+' get the job done against '+lt,wt+' claim crucial 2 points against '+lt,'Professional display from '+wt+' as they overcome '+lt];
    headlines.push(ic()+' '+gen[Math.floor(Math.random()*gen.length)]);
  }
  // Standings context
  var st=getSt();var wpos=st.findIndex(function(s){return s.id===wid;})+1;
  if(wpos===1&&G.standings[wid].p>=3&&Math.random()>0.4)headlines.push('📊 '+wn+' move to the top of the points table!');
  else if(wpos<=4&&G.standings[wid].w>=3&&Math.random()>0.55)headlines.push('📊 '+wn+' solidify playoff spot — '+G.standings[wid].w+' wins from '+G.standings[wid].p);
  var lpos=st.findIndex(function(s){return s.id===lid;})+1;
  if(lpos>=9&&G.standings[lid].l>=3&&Math.random()>0.4)headlines.push('📉 Tough times for '+ln+' — '+G.standings[lid].l+' losses in '+G.standings[lid].p+' matches');
  // Win streak
  var wf=G.form[wid]||[];if(wf.length>=3&&wf.slice(-3).every(function(x){return x==='W';}))headlines.push('🔥 '+wn+' on fire! '+wf.filter(function(x){return x==='W';}).length+' wins in their last '+wf.length);
  // Lose streak
  var lf=G.form[lid]||[];if(lf.length>=3&&lf.slice(-3).every(function(x){return x==='L';}))headlines.push('💔 '+ln+' in freefall — '+lf.filter(function(x){return x==='L';}).length+' consecutive losses');
  headlines=headlines.slice(0,4);
  headlines.forEach(function(h){G.news.unshift({t:h,md:G.matchDay,w:wid,l:lid});});
  if(G.news.length>40)G.news=G.news.slice(0,40);
}


// Game initialization
function initGame(name,tid){
  G.playerName=name.replace(/[<>&"']/g,'');G.teamId=tid;G.teams={};G.players={};G.standings={};G.form={};G.pstats={};G.news=[];G.playingXI={};G.captains={};
  TEAMS.forEach(t=>{G.teams[t.id]={...t};G.players[t.id]=SQ[t.id].map((p,i)=>({id:t.id+'_'+i,name:p.n,team:t.id,role:p.r,bat:p.b,bowl:p.w,overseas:p.o,bt:p.bt||'medium',field:p.f||60}));G.standings[t.id]={p:0,w:0,l:0,pts:0,nrr:0,rf:0,bf:0,ra:0,ba:0};G.form[t.id]=[];});TEAMS.forEach(t=>{G.playingXI[t.id]=bestXI(t.id);});
  TEAMS.forEach(t=>{var cn=DEF_CAPS[t.id];var cp=G.players[t.id].find(p=>p.name===cn);G.captains[t.id]=cp?cp.id:G.playingXI[t.id][0];});
  G.schedule=genSchedule();G.matchDay=0;G.season='league';G.champion=null;G.playoffMatches=[];G.matchState=null;save();G.screen='dashboard';render();showToast('Welcome '+name+'! Season started!');
}
// Real IPL format: 70 league matches, every team plays exactly 14 (7H + 7A).
// Within each group: round-robin home+away = 8 matches per team.
// Cross-group rival (paired by index): home+away = 2 matches.
// Cross-group non-rivals: 1 match each = 4 matches. Home is balanced
// using a deterministic ((j-i) mod 5) rule so each team has exactly 2
// home + 2 away among these.
function genSchedule(){
  if (typeof IPL_GROUPS === 'undefined') {
    // Fallback to legacy greedy generator if groups aren't defined
    var tids=TEAMS.map(function(t){return t.id;});var all=[];
    for(var i=0;i<tids.length;i++)for(var j=i+1;j<tids.length;j++){all.push([tids[i],tids[j]]);all.push([tids[j],tids[i]]);}
    for(var k=all.length-1;k>0;k--){var r=Math.floor(Math.random()*(k+1));var t=all[k];all[k]=all[r];all[r]=t;}
    return all.map(function(p,i){return{id:i,h:p[0],a:p[1],res:null,done:false};});
  }
  var A = IPL_GROUPS.A, B = IPL_GROUPS.B;
  var matches = [];
  // Within each group: round-robin home + away.
  [A, B].forEach(function(grp){
    for (var i = 0; i < grp.length; i++) {
      for (var j = i + 1; j < grp.length; j++) {
        matches.push([grp[i], grp[j]]);
        matches.push([grp[j], grp[i]]);
      }
    }
  });
  // Cross-group rivals: A[i] ↔ B[i] home+away.
  for (var i = 0; i < A.length; i++) {
    matches.push([A[i], B[i]]);
    matches.push([B[i], A[i]]);
  }
  // Cross-group non-rivals: 1 match each, home balanced via (j-i) mod 5.
  // Each A-team gets exactly 2 home + 2 away among its 4 non-rival pairs.
  for (var i = 0; i < A.length; i++) {
    for (var j = 0; j < B.length; j++) {
      if (i === j) continue;
      var diff = (j - i + 5) % 5;
      if (diff === 1 || diff === 2) matches.push([A[i], B[j]]);
      else                          matches.push([B[j], A[i]]);
    }
  }
  // Shuffle the order so the season feels mixed.
  for (var k = matches.length - 1; k > 0; k--) {
    var r = Math.floor(Math.random() * (k + 1));
    var tmp = matches[k]; matches[k] = matches[r]; matches[r] = tmp;
  }
  return matches.map(function(p, idx){ return { id: idx, h: p[0], a: p[1], res: null, done: false }; });
}
// Form system: returns -10 to +10 bonus based on recent performances

// Form & Captain
function getForm(pid){var s=getPS(pid);return s.form||0;}
function updateForm(pid,ms,tid){
  var s=getPS(pid);var delta=0;
  var sc=ms.sc[tid];if(sc&&sc.bm){
    var bm=sc.bm.find(function(b){return b.id===pid;});
    if(bm&&(bm.b>0||bm.out)){
      if(bm.r>=50)delta+=3;
      else if(bm.r>=30)delta+=1;
      else if(bm.r<15&&bm.b>=10)delta-=1;
      if(bm.r===0&&bm.out)delta-=2;
      var rec=s.recent||[];if(rec.length>=3&&rec.slice(-3).every(function(r){return r<15;}))delta-=2;
    }
  }
  if(sc&&sc.bw){
    var bw=sc.bw.find(function(b){return b.id===pid;});
    if(bw&&(bw.o>0||bw.b>0)){
      if(bw.w>=5)delta+=4;
      else if(bw.w>=3)delta+=3;
      else if(bw.w>=2)delta+=1;
      else if(bw.w===0&&bw.o>0){var eco=bw.r/bw.o;if(eco<7)delta+=1;else if(eco>10)delta-=2;}
    }
  }
  // Match-winning knock: top scorer in winning chase gets +3
  if(ms.inn===2&&ms.done&&ms.bat===tid){var winner=ms.res.includes(gt(tid).name);if(winner&&sc&&sc.bm){var bm2=sc.bm.find(function(b){return b.id===pid;});if(bm2&&bm2.r>0){var topR=0;sc.bm.forEach(function(b2){if(b2.r>topR)topR=b2.r;});if(bm2.r===topR)delta+=3;}}}
  // Feedback shield
  if(delta<0&&s.feedbackShield){delta=Math.ceil(delta/2);s.feedbackShield=false;}
  s.form=Math.max(-10,Math.min(10,s.form+delta));
}
function isCaptain(pid){for(var tid in G.captains){if(G.captains[tid]===pid)return true;}return false;}
function capTag(pid){return isCaptain(pid)?'<span style="font-size:0.5rem;font-weight:800;color:var(--o);background:rgba(255,176,32,0.12);padding:0.05rem 0.25rem;border-radius:3px;margin-left:0.25rem;vertical-align:middle">C</span>':'';}
function getCaptainType(pid){var p=gp(pid);if(!p)return'calm';if(p.role==='WK')return'calm';if(p.bat>=80&&p.bowl<40)return'aggressive';if(p.bowl>=60||p.role==='AR')return'tactical';if(p.bat>=70)return'aggressive';return'calm';}
function getPersonality(pid){var p=gp(pid);if(!p)return'neutral';var s=getPS(pid);if(s.personality)return s.personality;var pers=p.bat>=80&&p.bowl>=60?'confident':p.bat>=80?'confident':p.bowl>=75?'disciplined':'neutral';s.personality=pers;return pers;}

// Ball simulation
function simBall(bat,bowl,agg=50,phase='mid'){
  var bs=bat.bat/100,ws=bowl.bowl/100,am=agg/50;
  // Form adjustments
  var bf=getForm(bat.id)/200, wf=getForm(bowl.id)/200;
  bs=Math.min(0.98,Math.max(0.1,bs+bf)); ws=Math.min(0.98,Math.max(0.1,ws+wf));
  // Phase modifiers: pp=powerplay(1-6), mid=middle(7-15), death=death(16-20)
  var ppMod=1,fourMod=1,sixMod=1,wkMod=1,dotMod=1;
  if(phase==='pp'){fourMod=1.3;sixMod=1.15;wkMod=0.85;dotMod=0.85;}
  else if(phase==='death'){sixMod=1.4;fourMod=1.2;wkMod=1.25;dotMod=0.7;}
  // Pitch + field conditions
  var ms=G.matchState;
  if(ms&&ms.field){
    if(ms.field==='attacking'){wkMod*=1.2;fourMod*=1.15;sixMod*=1.1;dotMod*=0.9;}
    else if(ms.field==='defensive'){wkMod*=0.75;fourMod*=0.85;sixMod*=0.8;dotMod*=1.2;}
    else if(ms.field==='slip_cordon'){wkMod*=1.4;dotMod*=1.15;fourMod*=0.85;sixMod*=0.9;}
    else if(ms.field==='spread'){wkMod*=0.7;dotMod*=0.8;fourMod*=0.9;sixMod*=0.85;}
  }
  if(ms&&ms.pitch){
    var bt=(bowl.bt||'medium').toLowerCase();
    // Bowler-type × pitch-type matrix (real-world cricket: spin owns
    // Chepauk; pace eats Mohali on day-one green tinge; Wankhede red
    // soil gives carry but small ground means batters cash in).
    // Calibration v3: matrix only touches wkt/dot/single on
    // unfavourable pairings; boundary lift is the venue's job alone.
    // Spin and pace are sharper on their home pitch.
    if(ms.pitch.type==='batting'){
      // Bat-friendly — flat, true. Lower wkt rate, fewer dots.
      if(bt==='spin'){wkMod*=0.92;dotMod*=0.96;}
      else            {wkMod*=0.92;dotMod*=0.92;}
    } else if(ms.pitch.type==='seaming'){
      if(bt==='pace')      {wkMod*=1.40;fourMod*=0.88;dotMod*=1.18;}
      else if(bt==='medium'){wkMod*=1.25;fourMod*=0.92;dotMod*=1.12;}
      else /* spin */      {wkMod*=1.05;dotMod*=1.04;}
    } else if(ms.pitch.type==='spinning'){
      // Pace struggles to time on a slow turner; spin owns it.
      if(bt==='spin')       {wkMod*=1.45;dotMod*=1.22;sixMod*=0.88;fourMod*=0.90;}
      else if(bt==='medium'){wkMod*=0.95;dotMod*=1.06;fourMod*=0.95;}
      else /* pace */       {wkMod*=0.85;dotMod*=1.04;fourMod*=0.92;sixMod*=0.95;}
    }
    // Ground size at quarter-strength. Wankhede 0.92 → ×1.02, Chinnaswamy 0.85 → ×1.04.
    // The big differentiator on small grounds is altitude (Bangalore +5%) plus the natural
    // boost from a batting pitch type, which is rolled more often there anyway.
    if(ms.pitch.venue && typeof VENUES!=='undefined' && VENUES[ms.pitch.venue]){
      var v = VENUES[ms.pitch.venue];
      var boundaryRaw = 1 / (v.size || 1);
      var boundaryFactor = 1 + (boundaryRaw - 1) * 0.25;
      fourMod *= boundaryFactor;
      sixMod  *= boundaryFactor;
      if(v.altitude) sixMod *= (1 + v.altitude);
    }
    if(ms.pitch.weather==='cloudy'){wkMod*=1.1;}
    // Dew ramps with overs in inn 2. Halved magnitudes after sweep
    // showed 63% chase-win with old values (target +5–10% over no-dew).
    if(ms.pitch.dew && ms.inn===2){
      var dewIntensity = Math.max(0, Math.min(1, (ms.ov - 2) / 6));
      fourMod *= 1 + 0.10 * dewIntensity;
      sixMod  *= 1 + 0.07 * dewIntensity;
      wkMod   *= 1 - 0.10 * dewIntensity;
      dotMod  *= 1 - 0.04 * dewIntensity;
    }
  }
  // PP single bonus — small. Boundaries already get +30% from the
  // earlier `phase==='pp'` block; this just nudges rotation.
  var ppSingleBonus = (phase==='pp') ? 1.05 : 1.0;
  // Bowling plan modifiers
  if(ms&&ms.bowlPlan&&ms.bowlPlan!=='stump'){
    var bwSkill=bowl.bowl/100;var planScale=0.5+bwSkill/2;var riskScale=1.5-bwSkill/2;
    var bowlBt=bowl.bt||'medium';
    if(ms.bowlPlan==='full'){wkMod*=1+(0.15*planScale);dotMod*=1+(0.10*planScale);fourMod*=1+(0.15*riskScale);}
    else if(ms.bowlPlan==='short'&&(bowlBt==='pace'||bowlBt==='medium')){dotMod*=1+(0.20*planScale);wkMod*=1+(0.10*planScale);sixMod*=1+(0.20*riskScale);}
    else if(ms.bowlPlan==='outside'){dotMod*=1+(0.15*planScale);wkMod*=1+(0.10*planScale);}
    else if(ms.bowlPlan==='yorker'){var ykBoost=phase==='death'?2:1;dotMod*=1+(0.20*planScale*ykBoost);wkMod*=1+(0.10*planScale);fourMod*=1+(0.25*riskScale);}
    else if(ms.bowlPlan==='flight'&&bowlBt==='spin'){wkMod*=1+(0.15*planScale);sixMod*=1+(0.20*riskScale);}
    // Field-plan combos
    if(ms.field==='slip_cordon'&&ms.bowlPlan==='outside')wkMod*=1.15;
    if(ms.field==='attacking'&&ms.bowlPlan==='short')wkMod*=1.10;
    if(ms.field==='spread'&&ms.bowlPlan==='yorker')fourMod*=0.85;
    if(ms.field==='defensive'&&ms.bowlPlan==='full')dotMod*=1.10;
    if(ms.field==='attacking'&&ms.bowlPlan==='flight')wkMod*=1.12;
  }
  // Aerial intent against defensive fields
  if(ms&&ms.aerialIntent&&(ms.field==='spread'||ms.field==='defensive')){sixMod*=1.15;wkMod*=1.10;}
  // Collapse pressure
  if(ms&&ms.collapseTimer>0){var _capId=G.captains&&G.captains[ms.bat];var _capType=_capId?getCaptainType(_capId):'aggressive';var _pen=_capType==='calm'?-1:_capType==='tactical'?-2:-3;bs+=_pen/200;}
  // Team-strength differential: top-order batters vs bowling attack.
  // Shift is small (±0.03–0.05 typical); accumulates over an innings
  // into ~10–15 runs. Persists across balls because indices are stable.
  var batShift = 0, bowlShift = 0;
  if (ms && ms.teamIdx) {
    var batXI = ms.teamIdx[ms.bat];
    var bowlXI = ms.teamIdx[ms.bowl];
    if (batXI && bowlXI) {
      // Anchor at league median ~75. ±10 in topBat or pace is 1 std-dev.
      batShift  = (batXI.topBat - 75) / 200;          // ~±0.05
      bowlShift = (bowlXI.pace + bowlXI.spin) / 2;
      bowlShift = (bowlShift - 75) / 200;             // ~±0.05
    }
  }
  let pd=(0.38+ws*0.12-bs*0.08)*dotMod - batShift*0.20 + bowlShift*0.20,
      p1=0.26 * ppSingleBonus,
      p2=0.07+bs*0.03,
      p3=0.01,
      p4=(0.08+bs*0.05*am)*fourMod + batShift*0.10,
      p6=(0.03+bs*0.04*am)*sixMod + Math.max(0,batShift)*0.05,
      pw=(0.05+ws*0.07-bs*0.03+(am>1.2?0.02:0))*wkMod + bowlShift*0.20,
      pW=0.03,pN=0.01;
  // Clamp to keep things sane after stacked multipliers
  if (pd < 0.05) pd = 0.05;
  if (pw < 0.005) pw = 0.005;
  if (p4 < 0.005) p4 = 0.005;
  if (p6 < 0.002) p6 = 0.002;
  const tt=pd+p1+p2+p3+p4+p6+pw+pW+pN;pd/=tt;p1/=tt;p2/=tt;p3/=tt;p4/=tt;p6/=tt;pw/=tt;pW/=tt;pN/=tt;
  const outs=[{t:'dot',rn:0,p:pd},{t:'single',rn:1,p:p1},{t:'double',rn:2,p:p2},{t:'triple',rn:3,p:p3},{t:'four',rn:4,p:p4},{t:'six',rn:6,p:p6},{t:'wicket',rn:0,p:pw},{t:'wide',rn:1,p:pW},{t:'noball',rn:1,p:pN}];
  let r=Math.random(),c=0;for(const o of outs){c+=o.p;if(r<=c)return o;}return outs[0];
}

// Layer 1 commentary engine
function getBowlerType(pid){var p=gp(pid);return p&&p.bt?p.bt:'medium';}
function pickTemplate(category,bt,phase,agg,lastUsed){
  var pool=COM2[category]||COM2.dot;
  var recent=lastUsed||[];
  var valid=[];
  for(var i=0;i<pool.length;i++){
    var t=pool[i];
    if(recent.indexOf(i)>=0)continue;
    var btOk=t.bt.indexOf('any')>=0||t.bt.indexOf(bt)>=0;
    var phOk=t.phase.indexOf('any')>=0;
    if(!phOk)for(var j=0;j<t.phase.length;j++){if(t.phase[j]===phase){phOk=true;break;}}
    var aggOk=agg>=t.agg[0]&&agg<=t.agg[1];
    if(btOk&&phOk&&aggOk)valid.push(i);
  }
  if(!valid.length){valid=[];for(var i=0;i<pool.length;i++){if(recent.indexOf(i)<0)valid.push(i);};}
  if(!valid.length){for(var i=0;i<pool.length;i++)valid.push(i);}
  var pick=valid[Math.floor(Math.random()*valid.length)];
  return{text:pool[pick].text,idx:pick};
}
// Per-innings rate limiter for layer-2 modifier phrases. Emits the
// supplied text only if (a) the phrase hasn't been emitted within
// `cooldownBalls` balls AND (b) the per-innings cap hasn't been hit.
// Resets on innings change (see startInn2).
function _commEmitOnce(ms, phraseId, body, cooldownBalls, maxPerInnings) {
  cooldownBalls = cooldownBalls == null ? 12 : cooldownBalls;
  maxPerInnings = maxPerInnings == null ? 3 : maxPerInnings;
  if (!ms._comm) ms._comm = { last: {}, count: {} };
  var nowBall = (ms.ov * 6) + ms.obl;
  var lastBall = ms._comm.last[phraseId];
  var count = ms._comm.count[phraseId] || 0;
  if (count >= maxPerInnings) return '';
  if (lastBall != null && (nowBall - lastBall) < cooldownBalls) return '';
  ms._comm.last[phraseId] = nowBall;
  ms._comm.count[phraseId] = count + 1;
  return body;
}
function generateCommentary(ms,out,bat,bowl){
  var bt=getBowlerType(ms.bwi);
  var phase=getPhase(ms.ov);
  var agg=(ms.isUserBatting&&ms.batAgg&&ms.batAgg[bat.id])?ms.batAgg[bat.id]:ms.agg;
  var category=out.t==='dot'?'dot':out.t;
  if(!ms.lastComms)ms.lastComms={};
  if(!ms.lastComms[category])ms.lastComms[category]=[];
  var result=pickTemplate(category,bt,phase,agg,ms.lastComms[category]);
  ms.lastComms[category].push(result.idx);
  if(ms.lastComms[category].length>15)ms.lastComms[category].shift();
  // === LAYER 2: Situation Reactions ===
  var layer2='';
  var strIdx=ms._commStrIdx!==undefined?ms._commStrIdx:ms.str;
  var bsc=ms.sc[ms.bat].bm[strIdx];

  // Batting milestones
  if(bsc&&out.t!=='wicket'&&out.rn>0){
    var prevR=bsc.r-(out.rn||0);
    if(prevR<25&&bsc.r>=25)layer2+=' Brings up a handy 25 off '+bsc.b+' balls.';
    if(prevR<50&&bsc.r>=50)layer2+=' <strong>FIFTY!</strong> '+bat.name+' raises the bat! '+bsc.r+' off '+bsc.b+' balls.';
    if(prevR<75&&bsc.r>=75)layer2+=' 75 up! Magnificent innings from '+bat.name+'!';
    if(prevR<100&&bsc.r>=100)layer2+=' <strong>CENTURY!</strong> What an innings from '+bat.name+'! The dressing room is on its feet!';
  }
  // Dot pressure
  if(ms.dotStreak===3)       layer2+=_commEmitOnce(ms,'dot_pressure3', ' Building pressure, 3 dots in a row.', 18, 4);
  else if(ms.dotStreak===5)  layer2+=_commEmitOnce(ms,'dot_pressure5', ' Scoring completely dried up. Excellent discipline.', 18, 3);
  else if(ms.dotStreak===-1) layer2+=_commEmitOnce(ms,'dot_release',   ' Pressure released! That boundary was badly needed.', 12, 4);
  // Boundary streaks
  // Fires every ball after the 3rd boundary in an over until the over
  // ends — boundaryCount stays at 3 across non-boundary balls. Cooldown
  // 6 keeps it to once per over.
  if(ms.boundaryCount===3)layer2+=_commEmitOnce(ms,'over_3boundaries',' Three boundaries already this over! Taking '+bowl.name+' apart!',6,99);
  if(ms.sixStreak===2)layer2+=' Back-to-back sixes! In the zone!';
  if(ms.sixStreak===3)layer2+=' THREE SIXES IN A ROW! Unbelievable hitting!';
  // Partnership milestones (threshold crossing)
  if(ms.pship&&out.t!=='wicket'&&out.rn>0){var prevPship=ms.pship.r-(out.rn||0);if((prevPship<25&&ms.pship.r>=25)||(prevPship<50&&ms.pship.r>=50)||(prevPship<75&&ms.pship.r>=75)||(prevPship<100&&ms.pship.r>=100))layer2+=' Partnership worth '+ms.pship.r+' now. These two are well set.';}
  // Partnership broken
  if(out.t==='wicket'&&ms.lastPship&&ms.lastPship.r>=20)layer2+=' Huge breakthrough! That stand was worth '+ms.lastPship.r+'.';
  // New batsman narrative (when previous ball was a wicket — check if bsc.b<=1 and wk>0)
  if(bsc&&bsc.b===1&&ms.wk>0&&out.t!=='wicket')layer2+=' Fresh legs at the crease.';
  // Chase tracking (2nd innings)
  if(ms.inn===2&&ms.tgt){
    var need=ms.tgt-ms.rn;var maxOv=ms.rain&&ms.rain.revisedOvers?ms.rain.revisedOvers:20;
    var ballsLeft=Math.max(1,(maxOv-ms.ov)*6-ms.obl);
    if(ballsLeft<=6&&need>0)layer2+=' '+need+' off the final over. Everything on the line.';
    else if(ballsLeft<=12&&need>0)layer2+=' This is it. '+need+' from '+ballsLeft+' balls.';
    else if(ballsLeft<=30&&need>0)layer2+=' Need '+need+' from '+ballsLeft+' balls. Game on.';
    else if(need>0){var reqRR=need/(ballsLeft/6);
      // Rate-limit chase-state phrases — these used to fire every ball
      // while the band held (the famous "Under serious pressure now."
      // appearing 30× in one innings). emitOnce caps at 3/innings with
      // a 12-ball cooldown so transitions get one beat each.
      if(reqRR<6)        layer2+=_commEmitOnce(ms,'chase_cruising',  ' Cruising. Well under control.');
      else if(reqRR>14)  layer2+=_commEmitOnce(ms,'chase_impossible',' Almost impossible from here.');
      else if(reqRR>12)  layer2+=_commEmitOnce(ms,'chase_slipping',  ' Slipping away. Required rate climbing fast.');
      else if(reqRR>10)  layer2+=_commEmitOnce(ms,'chase_pressure',  ' Under serious pressure now.');
    }
  }
  // Bowling milestones
  var bwsc2=ms.sc[ms.bat].bw.find(function(b){return b.id===ms.bwi;});
  if(bwsc2&&out.t==='wicket'){
    if(bwsc2.w===3)layer2+=' Three wickets for '+bowl.name+' now!';
    if(bwsc2.w===5)layer2+=' <strong>FIVE-FOR!</strong> Extraordinary bowling from '+bowl.name+'!';
  }
  // Collapse commentary
  if(out.t==='wicket'){
    var inWindow=ms.recentWicketBalls.filter(function(b){return ms.totalBalls-b<=12;}).length;
    if(inWindow>=3)layer2+=' Three wickets in quick succession! The dressing room is tense.';
  }
  // Form-based commentary
  var batForm=getForm(bat.id);
  if(bsc&&bsc.r>=50&&batForm>=7)layer2=layer2.replace('raises the bat','raises the bat — in the form of his life');
  if(out.t==='wicket'&&bsc&&bsc.r<10&&batForm<=-3)layer2+=' Struggling for runs lately. Under real pressure.';
  // Dropped catch narrative callback
  if(ms.droppedCatches&&ms.droppedCatches.length&&bsc){
    var drop=ms.droppedCatches.find(function(d){return d.batId===bat.id;});
    if(drop&&bsc.r>=50&&bsc.r-(out.rn||0)<50)layer2+=' He was dropped on '+drop.runs+', and he\'s made them pay!';
  }

  // === LAYER 3: Momentum Narrative ===
  var layer3='';
  if(ms.momentum>50&&ms.momentum-((out.t==='six')?15:(out.t==='four')?8:0)<=50)
    layer3+=' Complete domination from '+gt(ms.bat).short+' in this phase!';
  if(ms.momentum<-50&&ms.momentum+(out.t==='wicket'?25:0)>=-50)
    layer3+=' '+gt(ms.bowl).short+' have wrestled back control!';
  // Phase summaries (check last ball of key overs: obl===5 means 6th ball about to trigger over-end)
  if(ms.obl===5){
    if(ms.ov===5){var ppS=ms.phaseStats.pp;layer3+=' Powerplay done: '+gt(ms.bat).short+' '+(ppS.r+(out.rn||0))+'/'+ppS.w+'.';}
    if(ms.ov===9){layer3+=' Halfway: '+gt(ms.bat).short+' '+ms.rn+'/'+ms.wk+'.';}
    if(ms.ov===14){layer3+=' Death overs approaching. '+ms.rn+'/'+ms.wk+'.';}
  }
  // Big over alert (first ball of new over, check previous over)
  if(ms.obl===0&&ms.overSummary&&ms.overSummary.runs>=20)
    layer3+=' Last over went for '+ms.overSummary.runs+'! Carnage!';

  return'<strong>'+bowl.name+'</strong> to <strong>'+bat.name+'</strong>, '+result.text+layer2+layer3;
}

// Commentary (fast path for AI vs AI matches)
function getCom(t,bat,bowl){const tpl=COM[t]||COM.dot;return'<strong>'+bowl.name+'</strong> to <strong>'+bat.name+'</strong>, '+tpl[Math.floor(Math.random()*tpl.length)];}

// Player/team lookups
function gp(pid){for(const tid in G.players){const p=G.players[tid].find(x=>x.id===pid);if(p)return p;}return null;}
function gt(tid){return G.teams[tid]||TEAMS.find(t=>t.id===tid);}
function gbo(tid){return G.playingXI[tid].map(pid=>gp(pid)).filter(Boolean);}
function gbw(tid){return G.playingXI[tid].map(pid=>gp(pid)).filter(p=>p&&(p.role==='BOWL'||p.role==='AR'));}
function getAvgFielding(tid){var xi=G.playingXI[tid]||[];var total=0;xi.forEach(function(id){var p=gp(id);if(p)total+=p.field||60;});return xi.length?Math.round(total/xi.length):60;}

// Batting position helper
function batPos(p){if(POS[p.name])return POS[p.name];if(p.role==='BOWL')return 10;if(p.role==='AR')return 7;if(p.role==='WK')return p.bat>=75?2:6;return p.bat>=80?2:p.bat>=65?4:5;}

// Best XI selection
function bestXI(tid){
  var pl=G.players[tid].slice();var xi=[];var oc=0;
  var wks=pl.filter(function(p){return p.role==='WK';}).sort(function(a,b){return b.bat-a.bat;});
  var bats=pl.filter(function(p){return p.role==='BAT';}).sort(function(a,b){return b.bat-a.bat;});
  var ars=pl.filter(function(p){return p.role==='AR';}).sort(function(a,b){return(b.bat+b.bowl)-(a.bat+a.bowl);});
  var bowls=pl.filter(function(p){return p.role==='BOWL';}).sort(function(a,b){return b.bowl-a.bowl;});
  function add(p){if(!p||xi.find(function(x){return x.id===p.id;}))return false;if(p.overseas&&oc>=4)return false;xi.push(p);if(p.overseas)oc++;return true;}
  for(var i=0;i<wks.length;i++){if(add(wks[i]))break;}
  var bc=0;for(var i=0;i<bowls.length&&bc<3;i++){if(add(bowls[i]))bc++;}
  var ac=0;for(var i=0;i<ars.length&&ac<3;i++){if(add(ars[i]))ac++;}
  for(var i=0;i<bats.length&&xi.length<11;i++){add(bats[i]);}
  if(xi.length<11){var rem=pl.filter(function(p){return!xi.find(function(x){return x.id===p.id;});}).sort(function(a,b){return b.bat-a.bat;});for(var i=0;i<rem.length&&xi.length<11;i++){if(!rem[i].overseas||oc<4)add(rem[i]);}}
  // Sort by real batting position
  xi.sort(function(a,b){return batPos(a)-batPos(b);});
  return xi.map(function(p){return p.id;});
}
// Match setup & bowling
function getBwOvers(ms){const sc=ms.sc[ms.bat];if(!sc||!sc.bw)return{};const m={};sc.bw.forEach(b=>{m[b.id]=b.o;});return m;}
function getAvailBowlers(ms){const bws=gbw(ms.bowl);const om=getBwOvers(ms);const lb=ms.lastBwi||null;return bws.filter(function(b){return!ms.injuredBowlers||ms.injuredBowlers.indexOf(b.id)<0;}).map(b=>{const ov=om[b.id]||0;return{...b,overs:ov,canBowl:ov<4&&b.id!==lb};});}
function autoPickBowler(ms){const bws=gbw(ms.bowl).filter(function(b){return!ms.injuredBowlers||ms.injuredBowlers.indexOf(b.id)<0;});const om=getBwOvers(ms);const lb=ms.lastBwi||null;const av=bws.filter(b=>(om[b.id]||0)<4&&b.id!==lb);const pool=av.length?av:bws.filter(b=>(om[b.id]||0)<4);if(!pool.length)return bws[0].id;const tot=pool.reduce((s,b)=>s+b.bowl,0);let r=Math.random()*tot,c=0;for(const b of pool){c+=b.bowl;if(r<=c)return b.id;}return pool[0].id;}
// Conditional pitch — driven by the home team's venue (real-world soil,
// climate, ground size, dew). Falls back to uniform if VENUES missing.
function genPitch(homeTid){
  var w=['clear','cloudy','humid'];
  var wt=w[Math.floor(Math.random()*w.length)];
  var venueKey = (typeof HOME_VENUE!=='undefined' && homeTid && HOME_VENUE[homeTid]) || null;
  var venue = venueKey && typeof VENUES!=='undefined' ? VENUES[venueKey] : null;
  var dist = venueKey && typeof VENUE_PITCH_DIST!=='undefined' ? VENUE_PITCH_DIST[venueKey] : null;
  var t;
  if (dist) {
    var r = Math.random(), acc = 0;
    var keys = ['batting','balanced','seaming','spinning'];
    t = 'balanced';
    for (var i = 0; i < keys.length; i++) {
      acc += dist[keys[i]] || 0;
      if (r <= acc) { t = keys[i]; break; }
    }
  } else {
    var types=['batting','balanced','seaming','spinning'];
    t = types[Math.floor(Math.random()*types.length)];
  }
  // Dew probability is venue-driven; humid weather still nudges it up.
  var dewBase = venue ? venue.dewP : 0.45;
  if (wt === 'humid') dewBase = Math.min(0.95, dewBase + 0.20);
  var dew = Math.random() < dewBase;
  return { type:t, weather:wt, dew:dew, venue:venueKey };
}
function createMS(hid,aid,tossWin,tossChoice){
  var tw=tossWin||hid;var bf,bowlF;
  if(tossChoice==='bat'){bf=tw;bowlF=tw===hid?aid:hid;}
  else if(tossChoice==='bowl'){bowlF=tw;bf=tw===hid?aid:hid;}
  else{bf=Math.random()<0.5?tw:(tw===hid?aid:hid);bowlF=bf===hid?aid:hid;}
  var pitch=genPitch(hid);
  return{hid,aid,bf,bowlF,inn:1,bat:bf,bowl:bowlF,ov:0,bl:0,rn:0,wk:0,tgt:null,str:0,ns:1,bwi:null,obl:0,comm:[],agg:50,batAgg:{},impSub:{},subPool:{},pitch:pitch,drs:{[hid]:2,[aid]:2},pship:{r:0,b:0,p1:0,p2:1},worm:{[bf]:[],[bowlF]:[]},mvp:null,sc:{[bf]:{r:0,w:0,o:0,b:0,bm:[],bw:[],fow:[]},[bowlF]:{r:0,w:0,o:0,b:0,bm:[],bw:[],fow:[]}},nbi:1,done:false,res:'',ibrk:false,tw,td:bf===tw?'bat':'bowl',mid:null,pid:null,lastBwi:null,needBowlPick:false,needBatPick:false,needDRS:false,lastWkt:null,isUserBowling:false,isUserBatting:false,superOver:false,soScores:null,field:'balanced',timeout:{[hid]:1,[aid]:1},momentum:0,bowlPlan:'stump',phaseApproach:null,targetBowler:null,respectBowler:null,runningStyle:'safe',aerialIntent:false,tacticalPause:null,droppedCatches:[],injuredBowlers:[],captainSuggestion:null,lastComms:{},collapseTimer:0,dotStreak:0,boundaryCount:0,sixStreak:0,currentOverBalls:[],overSummary:null,tempModifiers:[],recentWicketBalls:[],totalBalls:0,batVsPace:{},batVsSpin:{},phaseStats:{pp:{r:0,w:0,o:0},mid:{r:0,w:0,o:0},death:{r:0,w:0,o:0}},pausedForPartnership:false};
}
function initSC(ms,tid){const bats=gbo(tid);const bt=tid===ms.hid?ms.aid:ms.hid;const bowls=gbw(bt);ms.sc[tid].bm=bats.map(p=>({id:p.id,n:p.name,r:0,b:0,f:0,s:0,out:false,ho:'',sr:0}));ms.sc[tid].bw=bowls.map(p=>({id:p.id,n:p.name,o:0,b:0,r:0,w:0,e:0}));ms.isUserBowling=(ms.bowl===G.teamId);ms.isUserBatting=(ms.bat===G.teamId);if(ms.bowl!==G.teamId)ms.field=aiSetField(ms);
  // Team strength index — computed once per team, cached on ms.
  if(!ms.teamIdx)ms.teamIdx={};
  [ms.hid,ms.aid].forEach(function(t){
    if(ms.teamIdx[t])return;
    var xi=(G.playingXI[t]||[]).map(function(id){return gp(id);}).filter(Boolean);
    if(!xi.length)return;
    var top4=xi.slice(0,4);
    var pacers=xi.filter(function(p){var k=(p.bt||'medium').toLowerCase();return k==='pace'||k==='medium';});
    var spinners=xi.filter(function(p){return (p.bt||'').toLowerCase()==='spin';});
    var avg=function(arr,key){return arr.length?arr.reduce(function(s,p){return s+(p[key]||0);},0)/arr.length:75;};
    ms.teamIdx[t]={
      topBat: avg(top4,'bat'),
      pace:   pacers.length?avg(pacers,'bowl'):60,
      spin:   spinners.length?avg(spinners,'bowl'):60,
    };
  });
}
function getPhase(ov){return ov<6?'pp':ov<15?'mid':'death';}
function getMatchupHint(ms,bowlerId){
  if(!ms||!ms.sc||!ms.sc[ms.bat])return'';
  var strBm=ms.sc[ms.bat].bm[ms.str];if(!strBm)return'';
  var bw=gp(bowlerId);if(!bw)return'';
  var bt=bw.bt||'medium';var isSpin=bt==='spin';
  var key=isSpin?'batVsSpin':'batVsPace';
  var vs=ms[key]&&ms[key][strBm.id];
  if(vs&&vs.balls>=3){var sr=Math.round(vs.runs/vs.balls*100);return strBm.n+': '+vs.runs+'('+vs.balls+') vs '+(isSpin?'spin':'pace')+' SR:'+sr;}
  if(strBm.b<5)return'New batsman, only '+strBm.b+' balls faced. Attack early?';
  if(strBm.r>30)return strBm.n+' on '+strBm.r+'('+strBm.b+'), well set.';
  return'';
}

// Match play engine
function playB(ms){if(ms.done||ms.ibrk||ms.needBowlPick||ms.needBatPick||ms.needDRS||ms.tacticalPause)return null;const bt=ms.bat,blt=ms.bowl;if(!ms.sc[bt].bm.length)initSC(ms,bt);const sc=ms.sc[bt];
  // Safety: if striker is already out, find next available batsman
  var bscChk=sc.bm[ms.str];if(bscChk&&bscChk.out){for(var _fi=0;_fi<sc.bm.length;_fi++){var _fb=sc.bm[_fi];if(_fb&&!_fb.out&&_fi!==ms.ns){ms.str=_fi;break;}}if(sc.bm[ms.str]&&sc.bm[ms.str].out)return null;}
  // Use scorecard as source of truth for batsman (stays in sync after impact subs)
  const str=gp(sc.bm[ms.str].id);if(!str)return null;
  if(ms.obl===0&&!ms.bwi){if(ms.isUserBowling&&blt===G.teamId){ms.needBowlPick=true;return null;}else{ms.bwi=autoPickBowler(ms);}}const bw=gp(ms.bwi);const phase=getPhase(ms.ov);let strAgg=(ms.isUserBatting&&ms.batAgg&&ms.batAgg[str.id])?ms.batAgg[str.id]:ms.agg;
// Target/respect bowler aggression modifier
if(ms.isUserBatting){
  if(ms.targetBowler&&ms.bwi===ms.targetBowler)strAgg=Math.min(100,strAgg+15);
  if(ms.respectBowler&&ms.bwi===ms.respectBowler)strAgg=Math.max(10,strAgg-15);
}
// Sledging check
if(str.bat>=75&&bw.bowl>=75&&Math.random()<0.05&&ms.tempModifiers&&!ms.tempModifiers.find(function(m){return m.playerId===str.id||m.playerId===bw.id;})){
  var bothFired=Math.random()<0.5;
  ms.tempModifiers.push({playerId:str.id,modifier:bothFired?5:-5,ballsRemaining:6});
  ms.tempModifiers.push({playerId:bw.id,modifier:bothFired?5:5,ballsRemaining:6});
  ms.comm.unshift({o:ms.ov+'.'+ms.obl,r:'🗣️',t:'<strong>Words exchanged!</strong> Heated moment between <strong>'+str.name+'</strong> and <strong>'+bw.name+'</strong>!',tp:'info'});
}
// Apply temp modifiers to aggression
var strTempMod=ms.tempModifiers?ms.tempModifiers.find(function(m){return m.playerId===str.id;}):null;
if(strTempMod)strAgg=Math.max(10,Math.min(100,strAgg+strTempMod.modifier));
let out=simBall(str,bw,strAgg,phase);const ovStr=ms.ov+'.'+ms.obl;const bsc=sc.bm[ms.str];let bwsc=sc.bw.find(b=>b.id===bw.id);if(!bwsc){sc.bw.push({id:bw.id,n:bw.name,o:0,b:0,r:0,w:0,e:0});bwsc=sc.bw.find(b=>b.id===bw.id);}ms._commStrIdx=ms.str;var ct=ms.bat===G.teamId||ms.bowl===G.teamId?generateCommentary(ms,out,str,bw):getCom(out.t,str,bw);
// === MATCH EVENTS ===
// Dropped catch: chance depends on fielding team's avg fielding rating
var avgFielding=getAvgFielding(ms.bowl);
if(out.t==='wicket'&&Math.random()<(0.18-avgFielding/1000)){
  out={t:'dot',rn:0,p:0};
  ms.droppedCatches.push({batId:sc.bm[ms.str].id,runs:sc.bm[ms.str].r,over:ms.ov+'.'+ms.obl});
  ct='<strong>DROPPED!</strong> Put down in the field! <strong>'+str.name+'</strong> survives on '+sc.bm[ms.str].r+'!';
  ms.momentum=Math.min(100,ms.momentum+20);
}
// Close call: 8% of remaining wickets become dots + optional DRS
else if(out.t==='wicket'&&Math.random()<0.08){
  out={t:'dot',rn:0,p:0};
  ct='<strong>BIG APPEAL!</strong> The umpire says NOT OUT. Looked very close! <strong>'+str.name+'</strong> survives!';
  ms.momentum=Math.min(100,ms.momentum+10);
  // DO NOT trigger DRS - the drsReview function is designed for batting team only
}
// Aggressive running: convert some dots to singles, with run-out risk
if(ms.runningStyle==='aggressive'&&out.t==='dot'){
  if(Math.random()<(0.02+avgFielding/2000)){out={t:'wicket',rn:0,p:0};ct='<strong>RUN OUT!</strong> Risky running and a direct hit! <strong>'+str.name+'</strong> has to go!';}
  else if(Math.random()<0.12){out={t:'single',rn:1,p:0};ct+=' Quick running! They turn it into a single.';}
}
// === END MATCH EVENTS ===
let leg=true,rd='';if(out.t==='wide'){leg=false;ms.rn++;sc.r++;bwsc.r++;rd='WD';}else if(out.t==='noball'){leg=false;ms.rn++;sc.r++;bwsc.r++;bsc.b++;rd='NB';}else if(out.t==='wicket'){bsc.b++;bsc.out=true;var dTypes=['Caught at mid-off','Bowled','Caught behind','LBW','Caught at deep mid-wicket','Caught at slip','Run out','Stumped','Caught at long-on','Caught & Bowled'];var dt=dTypes[Math.floor(Math.random()*dTypes.length)];var bowlBO=gbo(blt);var keeper=bowlBO.find(function(p){return p.role==='WK';});var keeperName=keeper?keeper.name:'keeper';bsc.ho=dt.includes('Bowled')?'b '+bw.name:dt.includes('LBW')?'lbw '+bw.name:dt.includes('Run out')?'run out':dt.includes('Stumped')?'st \u2020'+keeperName+' b '+bw.name:dt.includes('Caught & Bowled')?'c & b '+bw.name:dt.includes('Caught behind')?'c \u2020'+keeperName+' b '+bw.name:'c sub b '+bw.name;ms.wk++;sc.w++;bwsc.w++;sc.fow.push({r:ms.rn,w:ms.wk,bn:str.name});rd='W';ms.lastPship=ms.pship?{r:ms.pship.r,b:ms.pship.b,p1:ms.pship.p1,p2:ms.pship.p2}:null;if(ms.pship)ms.pship={r:0,b:0,p1:ms.str,p2:ms.ns};
    // Save wicket info for potential DRS reversal
    ms.lastWkt={strIdx:ms.str,nsIdx:ms.ns,bscIdx:ms.str,bwId:bw.id,ho:bsc.ho,batName:str.name,bowlName:bw.name,dismissal:dt};
    ms.nbi++;var hasNext=ms.wk<10&&sc.bm.some(function(b,i){return!b.out&&i!==ms.ns&&b.b===0;});if(hasNext){
      // Check if user can review (user batting and has reviews left)
      var userBatting=ms.bat===G.teamId;
      if(userBatting&&ms.drs&&ms.drs[G.teamId]>0){ms.needDRS=true;}
      else if(userBatting){ms.needBatPick=true;}
      else{var nxt=-1;for(var _ni=0;_ni<sc.bm.length;_ni++){if(!sc.bm[_ni].out&&_ni!==ms.ns&&sc.bm[_ni].b===0){nxt=_ni;break;}}if(nxt>=0)ms.str=nxt;}
    }}else{const rns=out.rn;ms.rn+=rns;sc.r+=rns;bsc.r+=rns;bsc.b++;bwsc.r+=rns;if(rns===4)bsc.f++;if(rns===6)bsc.s++;rd=rns===0?'0':String(rns);if(ms.pship)ms.pship.r+=rns;if(rns%2===1){const tmp=ms.str;ms.str=ms.ns;ms.ns=tmp;}}if(leg){ms.obl++;bwsc.b++;sc.b++;if(ms.pship)ms.pship.b++;if(ms.obl>=6){ms.ov++;ms.obl=0;bwsc.o++;bwsc.e=bwsc.o>0?+(bwsc.r/bwsc.o).toFixed(1):0;const tmp2=ms.str;ms.str=ms.ns;ms.ns=tmp2;ms.lastBwi=ms.bwi;ms.bwi=null;if(ms.bowl!==G.teamId)ms.field=aiSetField(ms);
      // Rain check at end of each over in 2nd innings
      if(ms.inn===2&&!ms.rain)triggerRain(ms);
      if(ms.worm&&ms.worm[ms.bat])ms.worm[ms.bat].push(ms.rn);
      // Generate over summary BEFORE clearing currentOverBalls
      var prevOverBalls=ms.currentOverBalls.slice();
      if(prevOverBalls.length){var ovRuns=0,ovWkts=0;prevOverBalls.forEach(function(b){ovRuns+=b.rn;if(b.tp==='wicket')ovWkts++;});
      var bowlName=bw?bw.name:'Bowler';var planLabel={stump:'Stump to Stump',full:'Full & Straight',short:'Short & Hostile',outside:'Wide Outside Off',yorker:'Yorker Length',flight:'Flight & Spin'}[ms.bowlPlan]||'';
      var assess=ovWkts>0&&ovRuns<8?'Plan worked.':ovWkts===0&&ovRuns>12?'Expensive over.':ovWkts>0&&ovRuns>=10?'Mixed bag.':ovRuns<6?'Disciplined.':'Decent over.';
      ms.overSummary={runs:ovRuns,wkts:ovWkts};
      ms.comm.unshift({o:'Over '+(ms.ov),r:'📊',t:'<strong>Over '+(ms.ov)+' | '+bowlName+' | '+planLabel+' | '+ovWkts+'-'+ovRuns+'</strong> '+assess,tp:'oversummary'});}
      // NOW clear
      ms.boundaryCount=0;ms.currentOverBalls=[];
      var prevPhase=getPhase(ms.ov-1);ms.phaseStats[prevPhase==='pp'?'pp':prevPhase==='mid'?'mid':'death'].o++;
      // Tactical pause triggers (only for user matches)
      if((ms.bat===G.teamId||ms.bowl===G.teamId)&&!ms.tacticalPause){
        var _isUBowl=ms.bowl===G.teamId;var _isUBat=ms.bat===G.teamId;
        // End of powerplay
        if(ms.ov===6){
          var _pp=ms.phaseStats.pp;
          if(_isUBowl){ms.tacticalPause={type:'endPP_bowl',summary:gt(ms.bat).short+' '+_pp.r+'/'+_pp.w+' after powerplay.',options:[{label:'Stump to Stump',desc:'Safe, contain',action:{bowlPlan:'stump'}},{label:'Full & Straight',desc:'Attack the stumps',action:{bowlPlan:'full'}},{label:'Wide Outside Off',desc:'Tempt the edge',action:{bowlPlan:'outside'}}],captainRec:1,captainMsg:'Time to tighten up in the middle overs.'};}
          else if(_isUBat){ms.tacticalPause={type:'endPP_bat',summary:gt(ms.bat).short+' '+_pp.r+'/'+_pp.w+'. Set middle overs plan.',options:[{label:'Accumulate',desc:'Rotate, protect wickets',action:{phaseApproach:{mid:'accumulate'}}},{label:'Accelerate',desc:'Push the rate',action:{phaseApproach:{mid:'accelerate'}}},{label:'Manual',desc:'Use sliders',action:{phaseApproach:{mid:'default'}}}],captainRec:_pp.w>=2?0:1,captainMsg:_pp.w>=2?'We\'ve lost wickets. Let\'s rebuild.':'Good platform. Keep pushing.'};}
        }
        // Entering death overs
        if(ms.ov===15){
          if(_isUBowl){ms.tacticalPause={type:'death_bowl',summary:'Death overs. '+gt(ms.bat).short+' '+ms.rn+'/'+ms.wk+'.',options:[{label:'Yorker Length',desc:'Death specialist',action:{bowlPlan:'yorker'}},{label:'Short & Hostile',desc:'Bouncers',action:{bowlPlan:'short'}},{label:'Keep Current',desc:'Stay with current plan',action:{}}],captainRec:0,captainMsg:'Yorkers at the death. Trust the plan.'};}
          else if(_isUBat){ms.tacticalPause={type:'death_bat',summary:'Death overs. Need to accelerate.',options:[{label:'All Out Attack',desc:'Swing hard',action:{phaseApproach:{death:'allout'}}},{label:'Controlled',desc:'Pick your balls',action:{phaseApproach:{death:'controlled'}}},{label:'Manual',desc:'Use sliders',action:{phaseApproach:{death:'default'}}}],captainRec:ms.wk>=6?1:0,captainMsg:ms.wk>=6?'Wickets in hand is key.':'Time to go big!'};}
        }
        // After expensive over (18+ runs)
        if(_isUBowl&&ms.overSummary&&ms.overSummary.runs>=18){ms.tacticalPause={type:'expensive',summary:'That over went for '+ms.overSummary.runs+'! Change approach?',options:[{label:'Change Plan',desc:'Try something different',action:{bowlPlan:ms.bowlPlan==='stump'?'full':'stump'}},{label:'Stay Course',desc:'Back the current plan',action:{}}],captainRec:0,captainMsg:'Need to change something here.'};}
        // Partnership hurting (50+)
        if(_isUBowl&&ms.pship&&ms.pship.r>=50&&!ms.pausedForPartnership){ms.pausedForPartnership=true;ms.tacticalPause={type:'partnership',summary:'Partnership worth '+ms.pship.r+'. Need a breakthrough.',options:[{label:'Change Bowler',desc:'Fresh approach',action:{}},{label:'Short Ball Plan',desc:'Test the hook',action:{bowlPlan:'short'}},{label:'Try Spin',desc:'Flight and turn',action:{bowlPlan:'flight'}}],captainRec:0,captainMsg:'This partnership is hurting us. Mix it up.'};}
      }
      }}sc.o=ms.ov;sc.b=ms.obl;bsc.sr=bsc.b>0?+((bsc.r/bsc.b)*100).toFixed(1):0;// Track streaks and per-ball state
ms.totalBalls++;if(ms.collapseTimer>0)ms.collapseTimer--;
// Captain suggestion
if((ms.bat===G.teamId||ms.bowl===G.teamId)&&!ms.captainSuggestion){
  var _capSugId=G.captains[G.teamId];
  if(ms.bowl===G.teamId&&ms.boundaryCount>=2&&Math.random()<0.4){
    ms.captainSuggestion={text:'💬 Captain: They\'re finding gaps. Change the field?',expiresIn:3};
  }else if(ms.bowl===G.teamId&&out.t==='wicket'&&Math.random()<0.5){
    ms.captainSuggestion={text:'💬 Captain: Attack now while they\'re unsettled!',expiresIn:3};
  }else if(ms.bat===G.teamId&&ms.pship&&ms.pship.r>=40&&Math.random()<0.3){
    ms.captainSuggestion={text:'💬 Captain: Partnership building nicely. Keep it going.',expiresIn:3};
  }
}
if(ms.captainSuggestion){ms.captainSuggestion.expiresIn--;if(ms.captainSuggestion.expiresIn<=0)ms.captainSuggestion=null;}
// Bowler injury check
if(ms.bwi){var bwP=gp(ms.bwi);if(bwP&&bwP.bt==='pace'&&ms.ov>=12){
  var bwOv=ms.sc[ms.bat].bw.find(function(b){return b.id===ms.bwi;});
  if(bwOv&&bwOv.o>=3&&Math.random()<0.02&&ms.injuredBowlers.indexOf(ms.bwi)<0){
    ms.injuredBowlers.push(ms.bwi);
    ms.comm.unshift({o:ms.ov+'.'+ms.obl,r:'🏥',t:'<strong>INJURY!</strong> '+bwP.name+' has pulled up! Off the field.',tp:'info'});
  }
}}
ms.tempModifiers=ms.tempModifiers.filter(function(m){m.ballsRemaining--;return m.ballsRemaining>0;});
ms.momentum=Math.round(ms.momentum*0.98);
ms.currentOverBalls.push({r:rd,rn:out.rn||0,tp:out.t,plan:ms.bowlPlan});
if(out.t==='dot'||rd==='0'){ms.dotStreak++;ms.sixStreak=0;}
else{if(ms.dotStreak>=3&&(out.t==='four'||out.t==='six'))ms.dotStreak=-1;else ms.dotStreak=0;}
if(out.t==='four'||out.t==='six'){ms.boundaryCount++;ms.momentum+=out.t==='six'?15:8;if(out.t==='six')ms.sixStreak++;else ms.sixStreak=0;}else{ms.sixStreak=0;}
if(out.t==='dot'||rd==='0')ms.momentum-=5;
if(out.t==='wicket'){ms.momentum-=25;ms.recentWicketBalls.push(ms.totalBalls);ms.recentWicketBalls=ms.recentWicketBalls.filter(function(b){return ms.totalBalls-b<=12;});
// Collapse check
var recentWkts=ms.recentWicketBalls?ms.recentWicketBalls.filter(function(b){return ms.totalBalls-b<=12;}).length:0;
if(recentWkts>=3&&ms.collapseTimer===0){var _capId2=G.captains&&G.captains[ms.bat];var _capType2=_capId2?getCaptainType(_capId2):'aggressive';ms.collapseTimer=_capType2==='calm'?6:12;}}
ms.momentum=Math.max(-100,Math.min(100,ms.momentum));
var bwPlayer=ms.bwi?gp(ms.bwi):null;if(bwPlayer&&bwPlayer.bt){var bvKey=bwPlayer.bt==='spin'?'batVsSpin':'batVsPace';var strId=sc.bm[ms.str].id;if(!ms[bvKey][strId])ms[bvKey][strId]={runs:0,balls:0};ms[bvKey][strId].balls++;if(out.rn)ms[bvKey][strId].runs+=out.rn;}
var curPhase=getPhase(ms.ov);var ps=ms.phaseStats[curPhase==='pp'?'pp':curPhase==='mid'?'mid':'death'];if(out.t!=='wide'&&out.t!=='noball'){ps.r+=out.rn||0;if(out.t==='wicket')ps.w++;}
ms.comm.unshift({o:ovStr,r:rd,t:ct,tp:out.t});const ioEnd=ms.ov>=(ms.rain&&ms.rain.revisedOvers?ms.rain.revisedOvers:20)||ms.wk>=10;const chase=ms.inn===2&&ms.rn>=ms.tgt;if(chase){ms.done=true;const wn=ms.bat,ls=ms.bowl;ms.res=gt(wn).name+' won by '+(10-ms.wk)+' wicket'+(10-ms.wk!==1?'s':'');finM(ms,wn,ls);}else if(ioEnd){if(ms.inn===1){ms.tgt=ms.rn+1;ms.ibrk=true;}else{var mg=ms.tgt-1-ms.rn;if(mg===0){ms.superOver=true;ms.ibrk=true;ms.comm.unshift({o:ms.ov+'.'+ms.obl,r:'TIE',t:'<strong>MATCH TIED!</strong> We are heading to a Super Over!',tp:'info'});}else{ms.done=true;const wn=ms.bowl,ls=ms.bat;ms.res=gt(wn).name+' won by '+mg+' run'+(mg!==1?'s':'');finM(ms,wn,ls);}}}return ms.comm[0];}
function startInn2(ms){ms.ibrk=false;ms.inn=2;const tmp=ms.bat;ms.bat=ms.bowl;ms.bowl=tmp;ms.ov=0;ms.obl=0;ms.rn=0;ms.wk=0;ms.str=0;ms.ns=1;ms.nbi=1;ms.bwi=null;ms.lastBwi=null;ms.needBowlPick=false;ms.needBatPick=false;ms.needDRS=false;ms.lastWkt=null;ms.isUserBowling=(ms.bowl===G.teamId);ms.isUserBatting=(ms.bat===G.teamId);ms.field='balanced';if(ms.bowl!==G.teamId)ms.field=aiSetField(ms);
  ms._comm = { last: {}, count: {} }; // reset rate limiter for inn 2
  ms.momentum=0;ms.bowlPlan='stump';ms.dotStreak=0;ms.boundaryCount=0;ms.sixStreak=0;ms.currentOverBalls=[];ms.overSummary=null;ms.tempModifiers=[];ms.recentWicketBalls=[];ms.totalBalls=0;ms.batVsPace={};ms.batVsSpin={};ms.phaseStats={pp:{r:0,w:0,o:0},mid:{r:0,w:0,o:0},death:{r:0,w:0,o:0}};ms.droppedCatches=[];ms.injuredBowlers=[];ms.captainSuggestion=null;ms.tacticalPause=null;ms.pausedForPartnership=false;ms.collapseTimer=0;
  [ms.bat,ms.bowl].forEach(function(tid){if(tid!==G.teamId)aiImpSub(ms,tid);});
  initSC(ms,ms.bat);}

// DRS functions
function drsAccept(ms) {
  // Wicket stands, move to batsman pick
  ms.needDRS = false;
  ms.lastWkt = null;
  var sc=ms.sc[ms.bat];
  var hasNext=ms.wk<10&&sc.bm.some(function(b,i){return!b.out&&i!==ms.ns&&b.b===0;});
  if (hasNext) {
    ms.needBatPick = true;
  }
  save(); render();
}
function drsReview(ms) {
  ms.needDRS = false;
  ms.drs[G.teamId]--;
  var _drsCap=G.captains[G.teamId];var _drsType=_drsCap?getCaptainType(_drsCap):'calm';
  var drsChance=_drsType==='tactical'?0.45:_drsType==='calm'?0.38:0.30;
  var success=Math.random()<drsChance;
  if (success && ms.lastWkt) {
    // OVERTURN - reverse the dismissal
    var sc = ms.sc[ms.bat];
    var bsc = sc.bm[ms.lastWkt.strIdx];
    bsc.out = false;
    bsc.ho = '';
    ms.wk--;
    sc.w--;
    // Reverse bowler wicket
    var bwsc = sc.bw.find(function(b){return b.id === ms.lastWkt.bwId;});
    if (bwsc) bwsc.w--;
    // Remove last FOW
    if (sc.fow.length) sc.fow.pop();
    // Restore batting position
    ms.nbi--;
    ms.str = ms.lastWkt.strIdx;
    ms.ns = ms.lastWkt.nsIdx;
    // Restore partnership
    if(ms.lastPship)ms.pship={r:ms.lastPship.r,b:ms.lastPship.b,p1:ms.lastPship.p1,p2:ms.lastPship.p2};
    ms.comm.unshift({o: ms.ov + '.' + ms.obl, r: 'DRS', t: '<strong>DRS REVIEW — OVERTURNED! ✅</strong> ' + ms.lastWkt.batName + ' survives! The ' + ms.lastWkt.dismissal + ' decision is reversed. ' + ms.drs[G.teamId] + ' review' + (ms.drs[G.teamId] !== 1 ? 's' : '') + ' remaining.', tp: 'drs'});
    if (!G.achievements) G.achievements = {};
    if (!G.achievements.drs_success) { G.achievements.drs_success = {date: G.matchDay}; showToast('🏆 Achievement: Hawkeye Hero'); }
    showToast('DRS Successful! Batsman survives!');
  } else {
    // UPHELD - wicket stands
    ms.comm.unshift({o: ms.ov + '.' + ms.obl, r: 'DRS', t: '<strong>DRS REVIEW — UPHELD! ❌</strong> ' + (ms.lastWkt ? ms.lastWkt.batName : 'Batsman') + ' has to go. ' + ms.drs[G.teamId] + ' review' + (ms.drs[G.teamId] !== 1 ? 's' : '') + ' remaining.', tp: 'drs'});
    showToast('DRS Failed! Decision upheld.');
    // Move to batsman pick
    var sc3=ms.sc[ms.bat];
    var hasNext3=ms.wk<10&&sc3.bm.some(function(b,i){return!b.out&&i!==ms.ns&&b.b===0;});
    if (hasNext3) {
      ms.needBatPick = true;
    }
  }
  ms.lastWkt = null;
  save(); render();
}
function startSuperOver(ms){
  // Save original innings scorecards for result display
  ms.soOrig={};ms.soOrig[ms.bf]={r:ms.sc[ms.bf].r,w:ms.sc[ms.bf].w,o:ms.sc[ms.bf].o,b:ms.sc[ms.bf].b};
  ms.soOrig[ms.bowlF]={r:ms.sc[ms.bowlF].r,w:ms.sc[ms.bowlF].w,o:ms.sc[ms.bowlF].o,b:ms.sc[ms.bowlF].b};
  ms.ibrk=false;ms.superOver=true;ms.soScores={};
  ms.soInn=1;ms.soBat=ms.bowlF;ms.soBowl=ms.bf;
  // Setup first SO innings using standard scorecard structure
  ms.bat=ms.soBat;ms.bowl=ms.soBowl;
  ms.ov=0;ms.obl=0;ms.rn=0;ms.wk=0;ms.str=0;ms.ns=1;ms.nbi=2;ms.bwi=null;ms.lastBwi=null;
  ms.needBowlPick=false;ms.needBatPick=false;ms.needDRS=false;
  ms.isUserBowling=(ms.bowl===G.teamId);ms.isUserBatting=(ms.bat===G.teamId);
  // Create standard scorecards with top 3 batsmen and bowlers
  var batters=gbo(ms.bat).slice(0,3);
  var bowlers=gbw(ms.bowl);if(!bowlers.length)bowlers=gbo(ms.bowl).slice(0,3);
  ms.sc[ms.bat]={r:0,w:0,o:0,b:0,fow:[],
    bm:batters.map(function(p){return{id:p.id,n:p.name,r:0,b:0,f:0,s:0,out:false,ho:'',sr:0};}),
    bw:bowlers.slice(0,2).map(function(p){return{id:p.id,n:p.name,o:0,b:0,r:0,w:0,e:0};})
  };
  ms.tgt=null;ms.inn=3; // Use inn=3 to indicate SO
  ms.comm.unshift({o:'SO',r:'⚡',t:'<strong>SUPER OVER!</strong> '+gt(ms.soBat).short+' bat first. 6 balls, 3 batsmen.',tp:'info'});
  save();render();
}
function playSO(ms){
  if(ms.done||ms.soBreak||ms.needBowlPick||ms.needBatPick)return;
  var sc=ms.sc[ms.bat];if(!sc||!sc.bm||!sc.bm[ms.str])return;
  var str=gp(sc.bm[ms.str].id);if(!str)return;
  // Bowler selection - let user pick if they're bowling
  if(!ms.bwi){
    if(ms.bowl===G.teamId){ms.needBowlPick=true;return;}
    var bws=sc.bw;if(bws&&bws.length)ms.bwi=bws[0].id;else return;
  }
  var bw=gp(ms.bwi);if(!bw)return;
  var out=simBall(str,bw,75,'death');
  var bsc=sc.bm[ms.str];var bwsc=sc.bw.find(function(b){return b.id===bw.id;});
  if(!bwsc){sc.bw.push({id:bw.id,n:bw.name,o:0,b:0,r:0,w:0,e:0});bwsc=sc.bw[sc.bw.length-1];}
  var rd='',leg=true;
  if(out.t==='wide'){leg=false;ms.rn++;sc.r++;bwsc.r++;rd='WD';}
  else if(out.t==='noball'){leg=false;ms.rn++;sc.r++;bwsc.r++;bsc.b++;rd='NB';}
  else if(out.t==='wicket'){bsc.b++;bsc.out=true;bsc.ho='out';ms.wk++;sc.w++;bwsc.w++;rd='W';
    if(ms.wk<2&&ms.nbi<sc.bm.length){
      if(ms.bat===G.teamId){ms.needBatPick=true;}else{ms.str=ms.nbi;}
      ms.nbi++;
    }}
  else{var rns=out.rn;ms.rn+=rns;sc.r+=rns;bsc.r+=rns;bsc.b++;bwsc.r+=rns;if(rns===4)bsc.f++;if(rns===6)bsc.s++;rd=rns===0?'0':String(rns);if(rns%2===1){var tmp=ms.str;ms.str=ms.ns;ms.ns=tmp;}}
  if(leg){ms.obl++;bwsc.b++;sc.b++;if(ms.obl>=6){ms.ov++;ms.obl=0;bwsc.o++;}}
  sc.o=ms.ov;sc.b=ms.obl;bsc.sr=bsc.b>0?+((bsc.r/bsc.b)*100).toFixed(1):0;
  ms.comm.unshift({o:'SO.'+ms.obl,r:rd,t:getCom(out.t,str,bw),tp:out.t});
  // Check chase win (SO inn 2)
  if(ms.soInn===2&&ms.tgt&&ms.rn>=ms.tgt){
    ms.done=true;ms.res=gt(ms.bat).name+' win the Super Over!';
    finM(ms,ms.bat,ms.bowl);return;
  }
  // Check innings end: 6 balls bowled or all out
  var soEnd=(ms.ov>=1)||ms.wk>=2;
  if(soEnd){
    if(ms.soInn===1){
      ms.soScores[ms.bat]=ms.rn;
      ms.soBreak=true; // Pause for SO innings break
      ms.comm.unshift({o:'SO',r:'⚡',t:'<strong>End of Super Over innings 1.</strong> '+gt(ms.bat).short+' scored '+ms.rn+' runs.',tp:'info'});
    } else {
      ms.done=true;
      var s1=ms.soScores[ms.bowl]||0,s2=ms.rn;
      if(s2>s1)ms.res=gt(ms.bat).name+' win the Super Over!';
      else if(s2===s1)ms.res=gt(ms.bf).name+' win on boundary count!';
      else ms.res=gt(ms.bowl).name+' win the Super Over!';
      var wid2=ms.res.includes(gt(ms.hid).name)?ms.hid:ms.aid;var lid2=wid2===ms.hid?ms.aid:ms.hid;
      finM(ms,wid2,lid2);
    }
  }
}
function startSOInn2(){
  var ms=G.matchState;if(!ms)return;
  ms.soBreak=false;
  ms.soInn=2;
  var newBat=ms.bowl,newBowl=ms.bat;
  ms.bat=newBat;ms.bowl=newBowl;
  ms.tgt=(ms.soScores[newBowl]||0)+1;
  ms.ov=0;ms.obl=0;ms.rn=0;ms.wk=0;ms.str=0;ms.ns=1;ms.nbi=2;ms.bwi=null;
  ms.isUserBowling=(ms.bowl===G.teamId);ms.isUserBatting=(ms.bat===G.teamId);
  ms.needBowlPick=false;ms.needBatPick=false;
  var batters2=gbo(ms.bat).slice(0,3);
  var bowlers2=gbw(ms.bowl);if(!bowlers2.length)bowlers2=gbo(ms.bowl).slice(0,3);
  ms.sc[ms.bat]={r:0,w:0,o:0,b:0,fow:[],
    bm:batters2.map(function(p){return{id:p.id,n:p.name,r:0,b:0,f:0,s:0,out:false,ho:'',sr:0};}),
    bw:bowlers2.slice(0,2).map(function(p){return{id:p.id,n:p.name,o:0,b:0,r:0,w:0,e:0};})
  };
  ms.comm.unshift({o:'SO',r:'⚡',t:'<strong>Target: '+ms.tgt+'</strong> for '+gt(ms.bat).short+' in the Super Over.',tp:'info'});
  save();render();
}
function finM(ms,wid,lid){const mi=G.schedule.findIndex(m=>m.id===ms.mid);if(mi>=0){G.schedule[mi].res=wid;G.schedule[mi].done=true;}const ws=G.standings[wid],ls=G.standings[lid];ws.p++;ws.w++;ws.pts+=2;ls.p++;ls.l++;const i1=ms.sc[ms.bf],i2=ms.sc[ms.bowlF];const tb1=i1.o*6+i1.b,tb2=i2.o*6+i2.b;G.standings[ms.bf].rf+=i1.r;G.standings[ms.bf].bf+=tb1;G.standings[ms.bf].ra+=i2.r;G.standings[ms.bf].ba+=tb2;G.standings[ms.bowlF].rf+=i2.r;G.standings[ms.bowlF].bf+=tb2;G.standings[ms.bowlF].ra+=i1.r;G.standings[ms.bowlF].ba+=tb1;[wid,lid].forEach(tid=>{const s=G.standings[tid];if(s.bf>0&&s.ba>0)s.nrr=+((s.rf/(s.bf/6))-(s.ra/(s.ba/6))).toFixed(3);});G.form[wid].push('W');G.form[lid].push('L');if(G.form[wid].length>5)G.form[wid].shift();if(G.form[lid].length>5)G.form[lid].shift();collectMatchStats(ms);
  // Calculate MVP
  var allPerf=[];
  [ms.bf,ms.bowlF].forEach(function(tid){
    var sc=ms.sc[tid];
    sc.bm.forEach(function(b){if(b.b>0){var pts=b.r+(b.f*2)+(b.s*3)+(b.r>=50?15:0)+(b.r>=100?30:0);allPerf.push({id:b.id,n:b.n,team:tid,pts:pts,summary:b.r+'('+b.b+')'});}});
    sc.bw.forEach(function(b){if(b.w>0||b.o>0){var pts=b.w*25-(b.r/3)+(b.w>=3?15:0)+(b.w>=4?20:0);allPerf.push({id:b.id,n:b.n,team:tid,pts:pts,summary:b.w+'/'+b.r});}});
  });
  allPerf.sort(function(a,b){return b.pts-a.pts;});
  ms.mvp=allPerf[0]||null;
  // Track achievements
  checkAchievements(ms,wid,lid);
  genNews(ms,wid,lid);save();}

// Simulation, standings, save/load
function aiAgg(ms){var ov=ms.ov,rr=ov>0?ms.rn/(ov+ms.obl/6):0,wk=ms.wk;if(ms.inn===2&&ms.tgt){var need=ms.tgt-ms.rn;var ballsLeft=Math.max(1,(20-ov)*6-ms.obl);var reqRR=need/(ballsLeft/6);if(reqRR>12)return 85+Math.floor(Math.random()*15);if(reqRR>10)return 70+Math.floor(Math.random()*15);if(reqRR<6)return 30+Math.floor(Math.random()*20);return 45+Math.floor(Math.random()*25);}if(ov<6)return 55+Math.floor(Math.random()*20);if(ov>=16)return 65+Math.floor(Math.random()*25);if(wk>=5)return 30+Math.floor(Math.random()*20);return 40+Math.floor(Math.random()*30);}
function simFullMatch(hid,aid){G.playingXI[hid]=bestXI(hid);G.playingXI[aid]=bestXI(aid);var origH=G.playingXI[hid].slice();var origA=G.playingXI[aid].slice();var tw=Math.random()<0.5?hid:aid;var tc=Math.random()<0.5?'bat':'bowl';var ms=createMS(hid,aid,tw,tc);ms.agg=50;ms.subPool[hid]=autoSubPool(hid);ms.subPool[aid]=autoSubPool(aid);initSC(ms,ms.bf);aiImpSub(ms,hid);aiImpSub(ms,aid);while(!ms.done&&!ms.ibrk){ms.agg=aiAgg(ms);if(ms.needBowlPick){ms.bwi=autoPickBowler(ms);ms.needBowlPick=false;}if(ms.needBatPick){ms.str=ms.nbi;ms.needBatPick=false;}if(ms.needDRS){ms.needDRS=false;ms.lastWkt=null;}if(ms.tacticalPause){ms.tacticalPause=null;}playB(ms);}if(ms.ibrk&&!ms.superOver){startInn2(ms);while(!ms.done&&!ms.ibrk){ms.agg=aiAgg(ms);if(ms.needBowlPick){ms.bwi=autoPickBowler(ms);ms.needBowlPick=false;}if(ms.needBatPick){ms.str=ms.nbi;ms.needBatPick=false;}if(ms.needDRS){ms.needDRS=false;ms.lastWkt=null;}if(ms.tacticalPause){ms.tacticalPause=null;}playB(ms);}}if(ms.ibrk&&ms.superOver){G.matchState=ms;startSuperOver(ms);while(!ms.done&&!ms.soBreak){if(ms.needBowlPick){ms.bwi=autoPickBowler(ms);ms.needBowlPick=false;}if(ms.needBatPick){if(ms.nbi<ms.sc[ms.bat].bm.length)ms.str=ms.nbi;ms.needBatPick=false;}playSO(ms);}if(ms.soBreak&&!ms.done){startSOInn2();ms=G.matchState;while(!ms.done){if(ms.needBowlPick){ms.bwi=autoPickBowler(ms);ms.needBowlPick=false;}if(ms.needBatPick){if(ms.nbi<ms.sc[ms.bat].bm.length)ms.str=ms.nbi;ms.needBatPick=false;}playSO(ms);}}}G.playingXI[hid]=origH;G.playingXI[aid]=origA;return ms;}
function advToUser(){while(G.matchDay<G.schedule.length){const m=G.schedule[G.matchDay];if(m.done){G.matchDay++;continue;}if(m.h===G.teamId||m.a===G.teamId)return m;const ms=simFullMatch(m.h,m.a);m.done=true;m.res=ms.res;G.matchDay++;}return null;}

// ===== RAIN / DLS =====
function dlsTarget(score1, ov1, oversLeft) {
  // Realistic DLS: accounts for wickets-in-hand advantage with fewer overs
  // More overs remaining = teams can be more aggressive, so target scales non-linearly
  var resUsed = ov1 / 20;
  var resAvail = oversLeft / 20;
  // DLS-like curve: batting team has advantage with fewer overs (can go harder)
  var adjFactor = Math.pow(resAvail / resUsed, 0.85); // non-linear scaling
  var par = Math.round(score1 * adjFactor);
  // Ensure target is reasonable — at least 60% of original per-over rate
  var minTarget = Math.round((score1 / 20) * oversLeft * 0.9);
  return Math.max(par + 1, minTarget + 1);
}
function triggerRain(ms) {
  if (ms.rain || ms.superOver || ms.inn !== 2 || ms.ov < 6) return false;
  if (!ms.pitch || (ms.pitch.weather !== 'cloudy' && ms.pitch.weather !== 'humid')) return false;
  if (Math.random() > 0.02) return false; // 2% chance per over (was 6%)
  var oversLost = Math.floor(Math.random() * 3) + 1; // lose 1-3 overs (was 2-6)
  var revisedOvers = 20 - oversLost;
  if (revisedOvers <= ms.ov) revisedOvers = ms.ov + 2; // at least 2 more overs to play
  if (revisedOvers > 20) revisedOvers = 20;
  var sc1 = ms.sc[ms.bf]; // first innings score (team that batted first)
  var newTarget = dlsTarget(sc1.r, 20, revisedOvers);
  // Sanity: revised target can't be lower than current score + reasonable rate
  var minSane = ms.rn + Math.round((revisedOvers - ms.ov) * 6);
  if (newTarget < minSane) newTarget = minSane;
  ms.rain = { oversLost: oversLost, revisedOvers: revisedOvers, oldTarget: ms.tgt, newTarget: newTarget };
  ms.tgt = newTarget;
  ms.comm.unshift({o: ms.ov + '.0', r: '\u{1F327}\uFE0F', t: '<strong>RAIN DELAY!</strong> ' + oversLost + ' over' + (oversLost > 1 ? 's' : '') + ' lost. Revised target: <strong>' + newTarget + '</strong> off ' + revisedOvers + ' overs (DLS method). Was ' + ms.rain.oldTarget + ' off 20.', tp: 'info'});
  return true;
}

// ===== WIN PROBABILITY =====
function calcWinProb(hid, aid) {
  var hxi = G.playingXI[hid] || [];
  var axi = G.playingXI[aid] || [];
  // Calculate team strength from XI
  function teamStr(xi) {
    var bat = 0, bowl = 0, n = 0;
    xi.forEach(function(pid) {
      var p = gp(pid);
      if (p) { bat += p.bat; bowl += p.bowl; n++; }
    });
    return n > 0 ? (bat + bowl) / n : 50;
  }
  var hStr = teamStr(hxi), aStr = teamStr(axi);
  // Factor in form
  var hForm = (G.form[hid] || []).slice(-5);
  var aForm = (G.form[aid] || []).slice(-5);
  var hFormBonus = hForm.filter(function(f){return f==='W';}).length * 2;
  var aFormBonus = aForm.filter(function(f){return f==='W';}).length * 2;
  // Factor in standings position
  var st = getSt();
  var hPos = st.findIndex(function(s){return s.id===hid;});
  var aPos = st.findIndex(function(s){return s.id===aid;});
  var hPosBonus = (10 - hPos) * 0.5;
  var aPosBonus = (10 - aPos) * 0.5;
  var hTotal = hStr + hFormBonus + hPosBonus;
  var aTotal = aStr + aFormBonus + aPosBonus;
  var hProb = Math.round((hTotal / (hTotal + aTotal)) * 100);
  hProb = Math.max(15, Math.min(85, hProb)); // clamp 15-85
  return { h: hProb, a: 100 - hProb };
}

// ===== ACHIEVEMENTS =====
var ACHIEVEMENTS = [
  {id:'first_win', name:'First Blood', desc:'Win your first match', icon:'🏆'},
  {id:'win_5', name:'On a Roll', desc:'Win 5 matches', icon:'🔥'},
  {id:'win_10', name:'Dominant Force', desc:'Win 10 matches', icon:'💪'},
  {id:'streak_3', name:'Hat-trick of Wins', desc:'Win 3 in a row', icon:'⚡'},
  {id:'streak_5', name:'Unstoppable', desc:'Win 5 in a row', icon:'🚀'},
  {id:'score_200', name:'Run Machine', desc:'Score 200+ in an innings', icon:'💥'},
  {id:'bowl_out_100', name:'Bowling Masterclass', desc:'Bowl a team out under 100', icon:'🎯'},
  {id:'century', name:'Century Maker', desc:'A player scores 100+ for your team', icon:'💯'},
  {id:'fifer', name:'Fifer Club', desc:'A bowler takes 5 wickets for your team', icon:'🎳'},
  {id:'chase_180', name:'Chase Master', desc:'Successfully chase 180+', icon:'🏃'},
  {id:'super_over_win', name:'Nerve of Steel', desc:'Win a Super Over', icon:'😱'},
  {id:'drs_success', name:'Hawkeye Hero', desc:'Overturn a decision with DRS', icon:'📺'},
  {id:'playoff', name:'Playoff Bound', desc:'Qualify for playoffs', icon:'⭐'},
  {id:'finalist', name:'Grand Finalist', desc:'Reach the IPL Final', icon:'🥈'},
  {id:'champion', name:'Champion!', desc:'Win the IPL Championship', icon:'👑'},
  {id:'unbeaten_home', name:'Fortress', desc:'Win 7 home matches in a row', icon:'🏟️'},
  {id:'orange_cap', name:'Orange Cap Holder', desc:'Your player tops the run charts', icon:'🧡'},
  {id:'purple_cap', name:'Purple Cap Holder', desc:'Your player tops the wicket charts', icon:'💜'},
  {id:'clean_sweep', name:'Clean Sweep', desc:'Beat all 9 other teams at least once', icon:'🧹'},
  {id:'impact_sub_win', name:'Game Changer', desc:'Win a match after using Impact Sub', icon:'🔄'}
];
function checkAchievements(ms, wid, lid) {
  if (!G.achievements) G.achievements = {};
  var ut = G.teamId;
  var a = G.achievements;
  function unlock(id) {
    if (!a[id]) { a[id] = { date: G.matchDay }; showToast('🏆 Achievement: ' + ACHIEVEMENTS.find(function(x){return x.id===id;}).name); }
  }
  if (wid === ut) {
    unlock('first_win');
    if (G.standings[ut].w >= 5) unlock('win_5');
    if (G.standings[ut].w >= 10) unlock('win_10');
    var f = G.form[ut] || [];
    var streak = 0; for (var i = f.length - 1; i >= 0 && f[i] === 'W'; i--) streak++;
    if (streak >= 3) unlock('streak_3');
    if (streak >= 5) unlock('streak_5');
    // Check scorecards
    var myBatSc = ms.sc[ut] || (ms.bf === ut ? ms.sc[ms.bf] : ms.sc[ms.bowlF]);
    var oppBatSc = ms.sc[ut === ms.bf ? ms.bowlF : ms.bf];
    if (myBatSc && myBatSc.r >= 200) unlock('score_200');
    if (oppBatSc && oppBatSc.w >= 10 && oppBatSc.r < 100) unlock('bowl_out_100');
    if (myBatSc && myBatSc.bm) {
      myBatSc.bm.forEach(function(b) { if (b.r >= 100) unlock('century'); });
    }
    var myBowlSc = (ut === ms.bowl) ? ms.sc[ms.bat] : ms.sc[ut === ms.bf ? ms.bowlF : ms.bf];
    if (myBowlSc && myBowlSc.bw) {
      myBowlSc.bw.forEach(function(b) { if (b.w >= 5) unlock('fifer'); });
    }
    if (ms.tgt && ms.tgt >= 181 && wid === ms.bat && ms.bat === ut) unlock('chase_180');
    if (ms.superOver) unlock('super_over_win');
    if (ms.impSub && (ms.impSub[ut + '_1'] || ms.impSub[ut + '_2'])) unlock('impact_sub_win');
  }
  // DRS success tracked separately in useDRS
  // Playoff/champion tracked in startPO/advPO
  // Orange/Purple cap checked at season end
  var beaten = {};
  G.schedule.forEach(function(m) {
    if (m.done && m.res === ut) {
      var opp = m.h === ut ? m.a : m.h;
      beaten[opp] = true;
    }
  });
  if (Object.keys(beaten).length >= 9) unlock('clean_sweep');
}
function getSt(){return Object.entries(G.standings).map(([id,s])=>({id,...s})).sort((a,b)=>b.pts-a.pts||(parseFloat(b.nrr)||0)-(parseFloat(a.nrr)||0));}
function allPlayersStats(){const arr=[];for(const tid in G.players)G.players[tid].forEach(p=>{const s=getPS(p.id);arr.push({...p,...s,avg:batAvg(s),sr:batSR(s),eco:bowlEco(s),bavg:bowlAvg(s),bf:bestFig(s)});});return arr;}
function startPO(){G.season='playoffs';const t4=getSt().slice(0,4).map(s=>s.id);
  if(t4.includes(G.teamId)){if(!G.achievements)G.achievements={};G.achievements.playoff={date:G.matchDay};showToast('🏆 Achievement: Playoff Bound');}
  G.playoffMatches=[{id:'Q1',l:'Qualifier 1',h:t4[0],a:t4[1],res:null,done:false},{id:'EL',l:'Eliminator',h:t4[2],a:t4[3],res:null,done:false},{id:'Q2',l:'Qualifier 2',h:null,a:null,res:null,done:false},{id:'F',l:'Final',h:null,a:null,res:null,done:false}];save();}
function advPO(){const q=G.playoffMatches;if(q[0].done&&q[1].done&&!q[2].h){q[2].h=q[0].res===q[0].h?q[0].a:q[0].h;q[2].a=q[1].res;}if(q[2].done&&!q[3].h){q[3].h=q[0].res;q[3].a=q[2].res;}
  if(q[3].h&&(q[3].h===G.teamId||q[3].a===G.teamId)){if(!G.achievements)G.achievements={};if(!G.achievements.finalist){G.achievements.finalist={date:G.matchDay};}}
  if(q[3].done){G.champion=q[3].res;if(G.champion===G.teamId){if(!G.achievements)G.achievements={};G.achievements.champion={date:G.matchDay};}}
  save();}
function save(){try{localStorage.setItem('cd5',JSON.stringify(G));}catch(e){}}
function load(){try{const d=localStorage.getItem('cd5');if(d){var p=JSON.parse(d);if(!p.subPool||p.subPool===undefined){localStorage.removeItem('cd5');return false;}G=p;if(!G.captains)G.captains={};if(!G.news)G.news=[];if(!G.subPool)G.subPool=[];if(!G.achievements)G.achievements={};if(!G.playingXI)G.playingXI={};if(!G.standings)G.standings={};if(!G.form)G.form={};if(!G.pstats)G.pstats={};for(var _k in G.pstats){if(!G.pstats[_k].recent)G.pstats[_k].recent=[];if(!G.pstats[_k].recentWkts)G.pstats[_k].recentWkts=[];if(typeof G.pstats[_k].form==='undefined')G.pstats[_k].form=0;if(typeof G.pstats[_k].feedbackShield==='undefined')G.pstats[_k].feedbackShield=false;}if(G.matchState){if(!G.matchState.batAgg)G.matchState.batAgg={};if(!G.matchState.impSub)G.matchState.impSub={};if(!G.matchState.subPool)G.matchState.subPool={};if(G.matchState.preMatch===undefined)G.matchState.preMatch=false;if(G.matchState.needDRS===undefined)G.matchState.needDRS=false;if(!G.matchState.pitch)G.matchState.pitch=genPitch();if(!G.matchState.drs)G.matchState.drs={};if(!G.matchState.worm)G.matchState.worm={};if(!G.matchState.pship)G.matchState.pship={r:0,b:0,p1:0,p2:1};if(!G.matchState.mvp)G.matchState.mvp=null;if(!G.matchState.field)G.matchState.field='balanced';if(!G.matchState.timeout)G.matchState.timeout={};if(!G.matchState.soScores)G.matchState.soScores=null;var _ms=G.matchState;if(typeof _ms.momentum==='undefined')_ms.momentum=0;if(!_ms.bowlPlan)_ms.bowlPlan='stump';if(!_ms.currentOverBalls)_ms.currentOverBalls=[];if(!_ms.tempModifiers)_ms.tempModifiers=[];if(!_ms.recentWicketBalls)_ms.recentWicketBalls=[];if(!_ms.droppedCatches)_ms.droppedCatches=[];if(!_ms.injuredBowlers)_ms.injuredBowlers=[];if(!_ms.phaseStats)_ms.phaseStats={pp:{r:0,w:0,o:0},mid:{r:0,w:0,o:0},death:{r:0,w:0,o:0}};if(!_ms.batVsPace)_ms.batVsPace={};if(!_ms.batVsSpin)_ms.batVsSpin={};if(!_ms.lastComms)_ms.lastComms={};if(typeof _ms.dotStreak==='undefined')_ms.dotStreak=0;if(typeof _ms.boundaryCount==='undefined')_ms.boundaryCount=0;if(typeof _ms.sixStreak==='undefined')_ms.sixStreak=0;if(typeof _ms.totalBalls==='undefined')_ms.totalBalls=0;if(typeof _ms.collapseTimer==='undefined')_ms.collapseTimer=0;if(typeof _ms.runningStyle==='undefined')_ms.runningStyle='safe';if(typeof _ms.aerialIntent==='undefined')_ms.aerialIntent=false;if(typeof _ms.pausedForPartnership==='undefined')_ms.pausedForPartnership=false;}return true;}}catch(e){localStorage.removeItem('cd5');}return false;}
function showToast(m){const t=document.getElementById('toast');t.textContent='🏏 '+m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3000);}

