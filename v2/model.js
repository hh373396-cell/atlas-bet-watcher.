// Atlas experimental football model v0.1 — transparent Poisson baseline, not a validated betting model.
(function(root){
  function rng(seed){let x=(seed>>>0)||2463534242;return function(){x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}}
  function samplePoisson(lambda,random){const limit=Math.exp(-lambda);let k=0,p=1;do{k++;p*=random()}while(p>limit&&k<20);return k-1}
  function wilson(k,n){const z=1.96,p=k/n,z2=z*z,den=1+z2/n,mid=(p+z2/(2*n))/den,half=z*Math.sqrt((p*(1-p)+z2/(4*n))/n)/den;return [Math.max(0,mid-half),Math.min(1,mid+half)]}
  function run(input){
    const n=Math.max(1000,Math.min(100000,Math.floor(input.scenarios||10000)));
    const vals=['homeForHome','homeAgainstHome','awayForAway','awayAgainstAway'].map(k=>Number(input[k]));
    if(vals.some(v=>!Number.isFinite(v)||v<=0||v>6))throw new Error('Estadísticas insuficientes o inválidas para el modelo.');
    const [hf,ha,af,aa]=vals;
    const lh=Math.max(.15,Math.min(4.5,Math.sqrt(hf*aa)*1.04));
    const la=Math.max(.15,Math.min(4.5,Math.sqrt(af*ha)*.96));
    const seed=Number(input.seed)||20261222,random=rng(seed);
    const c={home:0,draw:0,away:0,btts:0,over25:0};
    for(let i=0;i<n;i++){const h=samplePoisson(lh,random),a=samplePoisson(la,random);if(h>a)c.home++;else if(h===a)c.draw++;else c.away++;if(h>0&&a>0)c.btts++;if(h+a>=3)c.over25++}
    const result={scenarios:n,seed,lambdaHome:lh,lambdaAway:la,probabilities:{},intervals:{}};
    for(const k of Object.keys(c)){result.probabilities[k]=c[k]/n;result.intervals[k]=wilson(c[k],n)}
    result.model='ATLAS-FOOTBALL-POISSON-0.1';result.validation='EXPERIMENTAL_NOT_CALIBRATED';
    result.limitations='Baseline Poisson independiente con medias locales/visitantes de temporada. Sin ajuste de fuerza de liga, alineaciones, lesiones, árbitro ni backtesting/calibración. No usar para recomendar apuestas.';
    return result;
  }
  root.AtlasModel={run};
})(globalThis);
