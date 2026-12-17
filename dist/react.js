'use client';
import{useEffect as n}from"react";import{Padiway as i}from"./padiway.esm.js";function p(t){return n(()=>{if(window.padiway)return;let o=new i(t);return window.padiway=o,()=>{o.destroy(),window.padiway=void 0}},[]),null}export{i as Padiway,p as PadiwayToolbar};
