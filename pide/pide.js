const v=document.querySelector('video');if(matchMedia('(prefers-reduced-motion:reduce)').matches){v.removeAttribute('autoplay');v.pause()}else v.play().catch(()=>{});
