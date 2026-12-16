(() => {
  'use strict';
  const key = 'sw-blog-pin-session-v1';
  const root = document.documentElement;
  let unlocked = false;
  try { unlocked = sessionStorage.getItem(key) === '1'; } catch (_) {}
  if (unlocked) return;
  root.classList.add('sw-pin-locked');
  const css = document.createElement('style');
  css.textContent = [
    'html.sw-pin-locked,html.sw-pin-locked body{overflow:hidden!important;overscroll-behavior:none!important}',
    'html.sw-pin-locked body>:not(#sw-pin-gate){visibility:hidden!important;pointer-events:none!important}',
    '#sw-pin-gate{box-sizing:border-box;position:fixed;inset:0;z-index:2147483647;visibility:visible!important;pointer-events:auto!important;display:flex;align-items:center;justify-content:center;overflow:auto;overscroll-behavior:contain;background:var(--paper,#fff);color:var(--ink,#151b2b);font-family:Manrope,system-ui,sans-serif;padding:24px;padding-top:max(24px,env(safe-area-inset-top));padding-bottom:max(24px,env(safe-area-inset-bottom));}',
    '#sw-pin-gate *{box-sizing:border-box}',
    '#sw-pin-gate .sw-pin-panel{width:100%;max-width:330px;margin:auto;text-align:center}',
    '#sw-pin-gate .sw-pin-lock-icon{width:52px;height:52px;border-radius:18px;background:var(--surface,#f7f8fa);color:var(--accent,#29384f);display:grid;place-items:center;margin:0 auto 24px}',
    '#sw-pin-gate h1{font-size:clamp(25px,6vw,32px);line-height:1.2;font-weight:800;letter-spacing:-.045em;color:inherit;margin:0 0 10px}',
    '#sw-pin-gate .sw-pin-sub{font-size:14px;line-height:1.6;color:var(--body-text,#555b66);margin:0}',
    '#sw-pin-gate .sw-pin-dots{display:flex;justify-content:center;align-items:center;gap:18px;margin:26px 0 12px}',
    '#sw-pin-gate .sw-pin-dot{height:13px;width:13px;border:1.5px solid var(--accent,#29384f);border-radius:50%;transition:background .15s,transform .15s}',
    '#sw-pin-gate .sw-pin-dot.filled{background:var(--accent,#29384f);transform:scale(1.05)}',
    '#sw-pin-gate .sw-pin-status{height:24px;margin:0 0 12px;font-size:12px;line-height:1.5;color:var(--body-text,#555b66)}',
    '#sw-pin-gate .sw-pin-status.error{color:#c24a4a}',
    '#sw-pin-gate .sw-pin-keypad{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;width:100%;max-width:300px;margin:0 auto}',
    '#sw-pin-gate button{min-width:0;width:100%;height:64px;border:0;border-radius:18px;background:var(--surface,#f7f8fa);color:var(--ink,#151b2b);font:600 25px/1 Manrope,system-ui,sans-serif;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:background .15s,transform .15s;display:grid;place-items:center}',
    '#sw-pin-gate button:active{transform:scale(.94);background:var(--surface-hover,#f0f2f6)}',
    '#sw-pin-gate button:focus-visible{outline:2px solid var(--accent,#29384f);outline-offset:3px}',
    '#sw-pin-gate button.sw-pin-clear,#sw-pin-gate button.sw-pin-delete{font-size:12px;background:transparent;color:var(--body-text,#555b66)}',
    '#sw-pin-gate .sw-pin-footer{margin:24px 0 0;font-size:11px;color:var(--body-text,#555b66);line-height:1.5}',
    '@media(max-height:660px){#sw-pin-gate .sw-pin-lock-icon{margin-bottom:13px;width:42px;height:42px}#sw-pin-gate .sw-pin-dots{margin-top:17px}#sw-pin-gate button{height:52px}#sw-pin-gate .sw-pin-footer{margin-top:16px}}',
    '@media(prefers-reduced-motion:reduce){#sw-pin-gate *{transition:none!important;animation:none!important}}'
  ].join('\n');
  document.head.append(css);
  function mount() {
    if (document.getElementById('sw-pin-gate')) return;
    let entered = '';
    const gate = document.createElement('div');
    gate.id = 'sw-pin-gate';
    gate.setAttribute('role','dialog');
    gate.setAttribute('aria-modal','true');
    gate.setAttribute('aria-labelledby','sw-pin-title');
    gate.innerHTML = '<div class="sw-pin-panel"><div class="sw-pin-lock-icon" aria-hidden="true"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"/></svg></div><h1 id="sw-pin-title">Введи код доступа</h1><p class="sw-pin-sub">Для входа в блог введи 4 цифры.</p><div class="sw-pin-dots" role="status" aria-label="Введено 0 из 4 цифр"><span class="sw-pin-dot" aria-hidden="true"></span><span class="sw-pin-dot" aria-hidden="true"></span><span class="sw-pin-dot" aria-hidden="true"></span><span class="sw-pin-dot" aria-hidden="true"></span></div><p class="sw-pin-status" aria-live="polite"></p><div class="sw-pin-keypad" aria-label="Цифровая панель"></div><p class="sw-pin-footer">Гайд от Ильи Всеволодова</p></div>';
    const siblings = Array.from(document.body.children).filter(el => !el.matches('script,style,link'));
    const previousInert = siblings.map(el => [el,el.inert]);
    siblings.forEach(el => {el.inert = true;});
    document.body.append(gate);
    const dots = [...gate.querySelectorAll('.sw-pin-dot')];
    const dotGroup = gate.querySelector('.sw-pin-dots');
    const status = gate.querySelector('.sw-pin-status');
    const keypad = gate.querySelector('.sw-pin-keypad');
    const paint = () => {
      dots.forEach((dot,i) => dot.classList.toggle('filled', i < entered.length));
      dotGroup.setAttribute('aria-label','Введено '+entered.length+' из 4 цифр');
    };
    const resetMessage = () => {status.textContent='';status.classList.remove('error');};
    const unlock = () => {
      try { sessionStorage.setItem(key,'1'); } catch (_) {}
      gate.remove();
      previousInert.forEach(([el,value]) => {el.inert=value;});
      root.classList.remove('sw-pin-locked');
      css.remove();
      window.dispatchEvent(new Event('resize'));
      document.dispatchEvent(new Event('sw-pin-unlocked'));
    };
    const press = value => {
      resetMessage();
      if(value==='clear') {entered='';paint();return;}
      if(value==='delete') {entered=entered.slice(0,-1);paint();return;}
      if(entered.length>=4)return;
      entered+=value;paint();
      if(entered.length===4) {
        if(entered==='1996'){unlock();return;}
        entered='';paint();status.classList.add('error');status.textContent='Неверный код. Попробуй ещё раз.';
      }
    };
    ['1','2','3','4','5','6','7','8','9','clear','0','delete'].forEach(value => {
      const b=document.createElement('button');b.type='button';
      if(value==='clear'){b.className='sw-pin-clear';b.textContent='Сброс';b.setAttribute('aria-label','Сбросить код');}
      else if(value==='delete'){b.className='sw-pin-delete';b.setAttribute('aria-label','Удалить последнюю цифру');b.innerHTML='<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 5H9l-7 7 7 7h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Z"/><path d="m12 9 6 6m0-6-6 6"/></svg>';}
      else {b.textContent=value;b.setAttribute('aria-label','Цифра '+value);}
      b.addEventListener('click',()=>press(value));keypad.append(b);
    });
    gate.addEventListener('keydown',e=>{
      if(e.key==='Tab'){
        const buttons=[...keypad.querySelectorAll('button')],first=buttons[0],last=buttons.at(-1);
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
      }
    });
    paint();
    keypad.querySelector('button').focus({preventScroll:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();