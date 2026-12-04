(() => {
 const $=s=>document.querySelector(s),form=$('#loginForm'),identity=$('#identity'),pass=$('#password'),msg=$('#formMessage'),toggle=$('#togglePassword'),caps=$('#capsWarning'),button=$('#submitButton');
 const DEFAULT_PASSWORD='2020';
 toggle?.addEventListener('click',()=>{const show=pass.type==='password';pass.type=show?'text':'password';toggle.setAttribute('aria-label',show?'مخفی‌کردن رمز عبور':'نمایش رمز عبور');});
 pass?.addEventListener('keyup',e=>caps?.classList.toggle('show',!!(e.getModifierState&&e.getModifierState('CapsLock'))));
 form?.addEventListener('submit',e=>{e.preventDefault();if(identity.value.trim().toLowerCase()!=='elias'){msg.textContent='شناسه کاربری اشتباه است.';msg.className='form-message error';identity.focus();return;} if(!pass.value){msg.textContent='رمز عبور را وارد کن.';msg.className='form-message error';pass.focus();return;}
 if(pass.value!==DEFAULT_PASSWORD){msg.textContent='رمز عبور اشتباه است. دوباره امتحان کن.';msg.className='form-message error';pass.value='';pass.focus();return;}
 sessionStorage.setItem('taizo-unlocked','1');sessionStorage.setItem('taizo-login-at',String(Date.now()));msg.textContent='دسترسی تأیید شد؛ در حال ورود...';msg.className='form-message success';button.disabled=true;setTimeout(()=>location.href='dashboard.html',350);
 });
 const card=$('#loginCard');if(card&&matchMedia('(pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform='rotateY('+(x*3)+'deg) rotateX('+(-y*3)+'deg)';});card.addEventListener('pointerleave',()=>card.style.transform='');}
})();