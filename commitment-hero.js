'use strict';
const heroVideo=document.querySelector('#hero-video');
const videoToggle=document.querySelector('#video-toggle');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
function updateVideoButton(){videoToggle.textContent=heroVideo.paused?'Play background video':'Pause background video'}
async function playBackground(){try{await heroVideo.play()}catch{/* The poster remains visible when autoplay is unavailable. */}updateVideoButton()}
videoToggle.hidden=false;
videoToggle.addEventListener('click',()=>{if(heroVideo.paused)playBackground();else{heroVideo.pause();updateVideoButton()}});
reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches){heroVideo.pause();updateVideoButton()}});
if(!reducedMotion.matches)playBackground();else updateVideoButton();
