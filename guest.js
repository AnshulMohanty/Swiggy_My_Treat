'use strict';
const key=location.hash.slice(1);
const target=$('invitation');
api('invitation',{key}).then(menu=>{
  guestView(target,menu,async(answer,cake)=>{
    await api('respond',{key,...answer});
    const total=(cake?.total||0)+(answer.side?menu.extra:0);
    target.innerHTML='<div class="box stack"><h2>Meal picked!</h2><p>'+esc(menu.dishes[answer.choice].name)+' is covered.</p>'+
      (cake?'<div><b>'+esc(cake.name)+' for '+esc(menu.host)+' · '+money(cake.total)+'</b><small>'+esc(routeLabel(cake))+'</small><small>To '+esc(menu.place)+' · '+esc(cake.window)+'</small></div>':'')+
      (answer.side?'<p>Small fries · '+money(menu.extra)+'</p>':'')+
      '<strong>Your separate total · '+money(total)+'</strong><small>Your host can now see your pick. No reservation, delivery or charge.</small></div>';
  });
}).catch(e=>{target.textContent=e.message});
