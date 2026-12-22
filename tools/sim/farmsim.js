// Baa-ck to Bed v2 farm economy sim (spec 10). Player: 2 sessions a day (morning, afternoon), each `act` s active.
const H=JSON.parse(process.env.H);
const K=+process.env.K||1.15, OFF=+process.env.OFF||0.25, CAP=8*3600, TAPS=1.5; // taps per s while tapping
const UNL=JSON.parse(process.env.UNL);
function run(act,tapShare,rested,label){
  let w=0,own=H.map(()=>0),got={},t=0,day=0,bonus=1;
  const rate=()=>H.reduce((s,h,i)=>s+h.r*own[i],0)*bonus;
  const cost=i=>Math.ceil(H[i].c*Math.pow(K,own[i]));
  const flock=d=>Math.min(12,d+(+process.env.F0||0)); // one dream sheep per finished night
  for(day=1;day<=30;day++){
    for(let ses=0;ses<2;ses++){
      // offline since last session: 16h overnight before session 0, 6h between
      const off=ses==0?16*3600:6*3600; bonus=1+0.10*flock(rested?day-1:0);
      w+=rate()*OFF*Math.min(off,CAP)*(ses==0&&rested?1.5:1);
      for(let s=0;s<act;s++){
        w+=rate(); if(s<act*tapShare) w+=TAPS*(1+0.02*rate());
        for(const [id,c] of UNL) if(!got[id]&&w>=c){ if(UNL.findIndex(u=>!got[u[0]])===UNL.findIndex(u=>u[0]===id)){w-=c;got[id]=day+(ses?'b':'a');} }
        const next=UNL.find(u=>!got[u[0]]);
        // buy best rate/cost helper, but keep saving if next unlock within 60 s of income
        let bi=-1,bv=0;H.forEach((h,i)=>{const v=h.r/cost(i);if(v>bv&&w>=cost(i)&&own[i]<(+process.env.MAX||1e9)){bv=v;bi=i;}});
        if(bi>=0&&!(next&&(next[1]-w)<rate()*60)){w-=cost(bi);own[bi]++;}
      }
    }
  }
  console.log(label,JSON.stringify(got),'own',own.join('/'),'rate',rate().toFixed(1));
}
run(300,0.4,true,'5min x2 rested ');
run(300,0.4,false,'5min x2 no-sleep');
run(120,0.5,true,'2min x2 rested ');
run(900,0.3,true,'15min x2 rested');
