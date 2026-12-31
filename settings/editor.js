'use strict';
function editor(Homey,card,d){
 function el(type,text='',parent=card){
   const element=document.createElement(type);
   element.textContent=text; parent.append(element);return element;
 }
 function button(label,fn,parent=card){
   const b=el('button',label,parent); b.onclick=fn; return b;
 }
 function inputs(labels){
   const row=el('div');row.className='coords';
   return labels.map(label=>{
     const node=el('input','',el('label',label,row));node.type='number';node.step='1';return node;
   });
 }
 el('h3','Zones personnalisées');
 if(!d.map) el('p','Carte active indisponible. Actualisez après synchronisation.');
 else {
   el('p','Carte '+d.map+' · Coordonnées Ecovacs en millimètres. Vérifiez le repère après chaque nouvelle cartographie.');
   const saved=el('div'), status=el('p');status.role='status';
   function edit(data){
     Homey.api('POST','/editZone',{robot:d.robot,map:d.map,...data},(err,rows)=>{
       if(err){status.textContent=err.message||'Modification impossible';return}
       status.textContent='Zones enregistrées'; d.zones=rows;render();
     });
   }
   function render(){
     saved.replaceChildren();
     for(const z of d.zones){
       const line=el('p',z.name+' · '+z.coords.join(', ')+' ',saved);
       button('Supprimer',()=>{if(confirm('Supprimer '+z.name+' ? Les Flows associés devront être modifiés.')) edit({remove:z.id})},line);
     }
   }
   render();
   const name=el('input');name.placeholder='Ex. Sous la table'; name.maxLength=64;
   const coords=inputs(['X1','Y1','X2','Y2']);
   const panel=el('details');el('summary','Dessiner sur le plan',panel);
   el('p','Indiquez les coordonnées des bords de l’image dans le repère du robot. X augmente vers la droite, Y vers le haut. Utilisez uniquement un plan non pivoté dont vous connaissez les limites.',panel);
   const bounds=inputs(['X gauche','Y haut','X droite','Y bas']);panel.append(bounds[0].parentNode.parentNode);
   const msg=el('p','',panel), canvas=el('canvas','',panel);
   canvas.hidden=true;canvas.style.cssText='max-width:100%;touch-action:none';
   const image=new Image(),ctx=canvas.getContext('2d');
   image.onload=()=>{canvas.width=image.width;canvas.height=image.height;canvas.hidden=false;draw()};
   image.onerror=()=>msg.textContent='Format image indisponible';
   panel.ontoggle=()=>{
     if(panel.open&&canvas.hidden) Homey.api('GET','/floor?robot='+d.robot+'&map='+encodeURIComponent(d.map),null,(err,res)=>{
       if(err||!res?.image){msg.textContent='Plan absent. Utilisez les coordonnées ou réessayez après synchronisation.';return}
       msg.textContent=''; image.src='data:image/png;base64,'+res.image.replace(/^data:image\/png;base64,/,'');
     });
   };
   function calibration(){
     const [a,b,c,e]=bounds.map(x=>x.valueAsNumber);
     return a<c&&b>e?[a,b,c,e]:null;
   }
   function draw(){
     if(canvas.hidden)return;
     ctx.drawImage(image,0,0);
     const limits=calibration();if(!limits)return;
     const [a,b,c,e]=limits;
     const [x,y,u,v]=coords.map(n=>n.valueAsNumber);
     const w=canvas.width/(c-a),h=canvas.height/(e-b);
     ctx.lineWidth=Math.max(2,canvas.width/150);ctx.strokeStyle='#e65c00';ctx.fillStyle='#ff980044';
     const box=[(x-a)*w,(y-b)*h,(u-x)*w,(v-y)*h];
     ctx.fillRect(...box);ctx.strokeRect(...box);
   }
   [...coords,...bounds].forEach(n=>n.oninput=draw);
   function point(ev,offset){
     const cal=calibration();
     if(!cal){msg.textContent='Renseignez les quatre limites du plan.';return}
     msg.textContent='';
     const [a,b,c,e]=cal,r=canvas.getBoundingClientRect();
     const clamp=x=>Math.max(0,Math.min(1,x));
     coords[offset].value=Math.round(a+(c-a)*clamp((ev.clientX-r.left)/r.width));
     coords[offset+1].value=Math.round(b+(e-b)*clamp((ev.clientY-r.top)/r.height));draw();
   }
   canvas.onpointerdown=ev=>{canvas.setPointerCapture(ev.pointerId);point(ev,0);point(ev,2)};
   canvas.onpointermove=ev=>{if(canvas.hasPointerCapture(ev.pointerId))point(ev,2)};
   canvas.onpointerup=ev=>point(ev,2);
   button('Ajouter la zone',()=>edit({name:name.value,coords:coords.map(x=>x.valueAsNumber)}));
 }
 el('h3','Missions observées · '+d.missions.length);
 const counts=new Map();
 for(const row of d.missions)counts.set(row.target,(counts.get(row.target)||0)+1);
 for(const [target,n] of counts)el('p',target+' · '+n+' départ(s)');
 const history=el('details');el('summary','Historique des 100 dernières missions',history);
 for(const row of d.missions)el('p',new Date(row.start).toLocaleString('fr-FR')+' · '+row.target+' · '+row.seconds+' s · '+(row.area==null?'surface inconnue':row.area+' m²'),history);
}
