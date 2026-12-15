'use strict';
(()=>{
 let ready=false,queued=false,wanted=null,lastTable=null;
 const height=()=>{queued=false;const root=document.querySelector('[data-gastat-publication]');if(root&&root.offsetWidth)parent.postMessage({type:'release-height',height:Math.ceil(root.getBoundingClientRect().height)+16},'*');};
 const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(height);}};
 function markReady(){if(ready||!document.querySelector('[data-gp-ready="true"]'))return;ready=true;if(window.PRODUCT_RELEASE_YEAR!=='2025'){const panel=document.querySelector('#gp-panel-methodology');if(panel){const note=document.createElement('div');note.className='gp-msummary';note.setAttribute('role','note');const text=document.createElement('p');text.textContent='المنهجية والجودة المعروضة هي نسخة المنتج المتاحة ضمن ملفات نشرة 2025. لم تُرفق نسخ المنهجية التاريخية؛ ولا يُفترض سريان هذه النسخة على الإصدار '+window.PRODUCT_RELEASE_YEAR+' دون اعتماد.';note.appendChild(text);panel.prepend(note);}}parent.postMessage({type:'release-ready'},'*');schedule();}
 const observer=new MutationObserver(()=>{markReady();schedule();if(ready){const table=document.querySelector('#gp-option-sel')?.value;if(table&&table!==lastTable){lastTable=table;parent.postMessage({type:'release-current-table',table},'*');}}});observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-gp-ready','hidden']});
 window.addEventListener('message',e=>{if(e.source!==parent||e.data?.type!=='release-tab'||!['tables','dashboard','methodology'].includes(e.data.tab))return;wanted=e.data.tab;const button=document.querySelector('#gp-tab-'+wanted);if(button){button.click();schedule();}});
 document.addEventListener('click',e=>{const tab=e.target.closest('.gp-tab[data-tab]');if(tab)parent.postMessage({type:'release-current-tab',tab:tab.dataset.tab},'*');});
 document.addEventListener('click',e=>{if(e.target.closest('.gp-info-archive')){e.preventDefault();e.stopImmediatePropagation();parent.postMessage({type:'release-picker-focus'},'*');}if(e.target.closest('#gp-copy')){e.preventDefault();e.stopImmediatePropagation();parent.postMessage({type:'release-copy-link',table:document.querySelector('#gp-option-sel')?.value||lastTable},'*');}},true);
 if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(schedule);window.addEventListener('load',()=>{const root=document.querySelector('[data-gastat-publication]');if(root)ro.observe(root);});}
 window.addEventListener('load',()=>{markReady();schedule();});window.addEventListener('resize',schedule);markReady();
})();
