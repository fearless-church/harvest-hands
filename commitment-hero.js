'use strict';
const heroVideo=document.querySelector('#hero-video');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
async function playBackground(){
 try{await heroVideo.play()}catch{/* Keep the poster visible if autoplay is unavailable. */}
}
reducedMotion.addEventListener('change',()=>{
 if(reducedMotion.matches)heroVideo.pause();
 else playBackground();
});
if(!reducedMotion.matches)playBackground();
