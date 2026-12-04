(() => {
 const $=s=>document.querySelector(s),toast=$('#appToast');let installEvent=null;
 const notify=(message)=>{if(!toast)return;toast.textContent=message;toast.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>toast.classList.remove('show'),3600);};
 const install=async()=>{if(installEvent){installEvent.prompt();const choice=await installEvent.userChoice;installEvent=null;if(choice.outcome==='accepted')notify('TAIZO به دستگاهت اضافه شد.');return;}notify('برای نصب: از منوی مرورگر «Add to Home Screen» یا «Install app» را انتخاب کن.');};
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;const b=$('#installButton');if(b)b.hidden=false;});
 window.addEventListener('appinstalled',()=>{installEvent=null;const b=$('#installButton');if(b)b.hidden=true;notify('TAIZO با موفقیت نصب شد.');});
 ['#installButton','#dockInstall'].forEach(s=>$(s)?.addEventListener('click',install));
 const saved=localStorage.getItem('taizo-theme');if(saved==='light')document.body.classList.add('theme-light');
 $('#themeToggle')?.addEventListener('click',()=>{const light=document.body.classList.toggle('theme-light');localStorage.setItem('taizo-theme',light?'light':'dark');notify(light?'تم روشن فعال شد.':'تم تیره فعال شد.');});
 $('#notifyToggle')?.addEventListener('click',async()=>{
   if(!('Notification'in window)){notify('این مرورگر از اعلان‌ها پشتیبانی نمی‌کند.');return;}
   if(!isSecureContext){notify('برای اعلان‌ها باید سایت با HTTPS باز شود.');return;}
   const permission=await Notification.requestPermission();
   if(permission==='granted'){try{const reg=await navigator.serviceWorker.ready;await reg.showNotification('TAIZO فعال شد',{body:'اعلان‌های محلی این دستگاه آماده‌اند. اعلان‌های زمان‌بندی‌شده پس از اتصال بک‌اند فعال می‌شوند.',icon:'assets/img/taizo-mark.svg'});}catch(e){notify('مجوز اعلان فعال شد.');}}
   else notify('مجوز اعلان داده نشد.');
 });
 if('serviceWorker'in navigator&&isSecureContext){window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>notify('حالت آفلاین فعلاً در دسترس نیست.')));}
})();