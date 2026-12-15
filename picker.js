'use strict';
(()=>{
 const releases=window.RELEASE_MANIFEST,$=id=>document.getElementById(id),validTabs=['tables','dashboard','methodology'];
 const params=new URLSearchParams(location.hash.slice(1)),state={release:releases.some(r=>r.id===params.get('release'))?params.get('release'):'2025',picker:['dropdown','radio','disclosure'].includes(params.get('picker'))?params.get('picker'):'dropdown',tab:validTabs.includes(params.get('tab'))?params.get('tab'):'tables'};
 let active=null,pending=null,timer=null,loading=false,expanded=false,focusAfterCommit=false,lastRequested=state.release;
 if(/^[a-z0-9.-]{1,40}$/i.test(params.get('table')||''))state.table=params.get('table');
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const chev='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
 function sync(){history.replaceState(null,'','#'+new URLSearchParams(state).toString());}
 function drawPicker(){
  const item=releases.find(r=>r.id===state.release),disabled=loading?' disabled':'';
  $('pickerConcept').value=state.picker;
  $('pickerDescription').textContent={dropdown:'يناسب الجوال ويستوعب زيادة الإصدارات.',radio:'يُظهر السنوات مباشرة للوصول السريع إلى النشرة.',disclosure:'يعرض أسماء النشرات في قائمة عند طلب تغيير الإصدار.'}[state.picker];
  const meta=`<div class="picker-title"><h1 class="picker-selected">${escape(item.title)}</h1></div>`;
  if(state.picker==='dropdown')$('releasePicker').innerHTML=`<div class="picker-row"><div class="gp-field"><label class="picker-label" for="releaseSelect">اختر النشرة</label><div class="picker-select"><select id="releaseSelect"${disabled}>${releases.map(r=>`<option value="${r.id}"${r.id===state.release?' selected':''}>${r.id}</option>`).join('')}</select>${chev}</div></div>${meta}</div>`;
  if(state.picker==='radio')$('releasePicker').innerHTML=`<div class="picker-row"><fieldset class="picker-years"${disabled}><legend>اختر النشرة</legend>${releases.map(r=>`<label><input type="radio" name="releaseYear" value="${r.id}"${r.id===state.release?' checked':''}><span>${r.id}</span></label>`).join('')}</fieldset>${meta}</div>`;
  if(state.picker==='disclosure')$('releasePicker').innerHTML=`<div class="picker-row">${meta}<button class="picker-change" id="changeRelease" type="button" aria-expanded="${expanded}" aria-controls="releaseList"${disabled}>تغيير النشرة${chev}</button></div><div class="picker-list" id="releaseList"${expanded?'':' hidden'}>${releases.map(r=>`<div class="picker-list-row"><span>${escape(r.title)}</span><button type="button" data-release="${r.id}" aria-pressed="${r.id===state.release}"${disabled}>${r.id===state.release?'معروضة':'اختيار'}</button></div>`).join('')}</div>`;
 }
 function tell(frame,tab){frame?.contentWindow?.postMessage({type:'release-tab',tab},'*');}
 function loadRelease(year){
  if(loading)return;const item=releases.find(r=>r.id===year);if(!item)return;if(active&&year===state.release)return;
  loading=true;expanded=false;$('loading').hidden=false;$('loading').textContent='جارٍ تحميل نشرة '+year+'…';$('loadError').hidden=true;$('publicationStage').setAttribute('aria-busy','true');drawPicker();
  lastRequested=year;
  const frame=document.createElement('iframe');frame.className='pending';frame.dataset.release=year;frame.title=item.title;frame.src=item.url+(state.table&&year===state.release?'#table='+encodeURIComponent(state.table):'');frame.style.height=(active?.style.height||'1500px');pending=frame;$('publicationStage').appendChild(frame);
  timer=setTimeout(()=>{if(pending===frame){frame.remove();pending=null;loading=false;$('loading').hidden=true;$('loadError').hidden=false;$('publicationStage').setAttribute('aria-busy','false');drawPicker();}},30000);
 }
 function commit(frame){
  if(frame!==pending)return;clearTimeout(timer);if(frame.dataset.release!==state.release)delete state.table;active?.remove();active=frame;pending=null;active.className='';state.release=frame.dataset.release;loading=false;expanded=false;$('loading').hidden=true;$('loadError').hidden=true;$('publicationStage').setAttribute('aria-busy','false');drawPicker();sync();$('releaseLive').textContent='تم عرض نشرة '+state.release;
  if(focusAfterCommit){if(state.picker==='disclosure')$('changeRelease')?.focus();else if(state.picker==='radio')$('releasePicker').querySelector('input:checked')?.focus();else $('releaseSelect')?.focus();focusAfterCommit=false;}
 }
 $('releasePicker').addEventListener('change',e=>{if(e.target.id==='releaseSelect'||e.target.name==='releaseYear'){focusAfterCommit=true;loadRelease(e.target.value);}});
 $('releasePicker').addEventListener('click',e=>{const button=e.target.closest('[data-release]');if(button){focusAfterCommit=true;loadRelease(button.dataset.release);}if(e.target.closest('#changeRelease')){expanded=!expanded;drawPicker();$('changeRelease').focus();}});
 $('releasePicker').addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded){expanded=false;drawPicker();$('changeRelease')?.focus();}});
 $('pickerConcept').addEventListener('change',e=>{state.picker=e.target.value;expanded=false;drawPicker();sync();});
 $('cleanPreview').addEventListener('click',()=>{$('previewIntro').hidden=true;$('restorePreview').hidden=false;$('cleanPreview').setAttribute('aria-expanded','false');$('showPreview').setAttribute('aria-expanded','false');const control=$('releasePicker').querySelector('select,input:checked,button');control?.focus();});
 $('showPreview').addEventListener('click',()=>{$('previewIntro').hidden=false;$('restorePreview').hidden=true;$('cleanPreview').setAttribute('aria-expanded','true');$('showPreview').setAttribute('aria-expanded','true');$('pickerConcept').focus();});
 $('retry').addEventListener('click',()=>loadRelease(lastRequested));
 window.addEventListener('message',e=>{
  if(!e.data||![active,pending].filter(Boolean).some(f=>f.contentWindow===e.source))return;
  const frame=[active,pending].find(f=>f?.contentWindow===e.source);
  if(e.data.type==='release-ready'){tell(frame,state.tab);if(frame===pending)commit(frame);}
  if(e.data.type==='release-height'&&Number.isFinite(e.data.height)&&e.data.height>0)frame.style.height=Math.min(150000,Math.max(400,e.data.height))+'px';
  if(e.data.type==='release-current-tab'&&frame===active&&validTabs.includes(e.data.tab)){state.tab=e.data.tab;sync();}
  if(e.data.type==='release-picker-focus'&&frame===active){if(state.picker==='disclosure')expanded=true;drawPicker();$('releasePicker').scrollIntoView({block:'start'});$('releasePicker').querySelector('select,input:checked,button')?.focus();}
  if(e.data.type==='release-current-table'&&frame===active&&/^[a-z0-9.-]{1,40}$/i.test(e.data.table||'')){state.table=e.data.table;sync();}
  if(e.data.type==='release-copy-link'&&frame===active){if(/^[a-z0-9.-]{1,40}$/i.test(e.data.table||''))state.table=e.data.table;sync();const value=location.href;const fallback=()=>{const input=document.createElement('textarea');input.value=value;input.style.position='fixed';input.style.opacity='0';document.body.appendChild(input);input.select();const ok=document.execCommand('copy');input.remove();$('releaseLive').textContent=ok?'تم نسخ رابط العرض':'تعذر النسخ التلقائي. يمكن نسخ عنوان الصفحة.';};if(navigator.clipboard?.writeText)navigator.clipboard.writeText(value).then(()=>{$('releaseLive').textContent='تم نسخ رابط العرض';},fallback);else fallback();}
 });
 window.addEventListener('hashchange',()=>{const p=new URLSearchParams(location.hash.slice(1));if(['dropdown','radio','disclosure'].includes(p.get('picker')))state.picker=p.get('picker');if(validTabs.includes(p.get('tab')))state.tab=p.get('tab');const year=p.get('release');if(releases.some(r=>r.id===year)&&year!==state.release)loadRelease(year);else{drawPicker();tell(active,state.tab);}});
 drawPicker();loadRelease(state.release);
})();
