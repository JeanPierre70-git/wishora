(() => {
  const $ = id => document.getElementById(id);
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const load = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const catNames = {fr:['Anniversaire','Mariage','Noël','Nouvel An','Naissance','Réussite','Saint-Valentin','Remerciement','Autre'],en:['Birthday','Wedding','Christmas','New Year','Birth','Achievement','Valentine\'s Day','Thank you','Other']};
  const palettes = {anniversaire:['#fff8e9','#17243b'],mariage:['#5b4636','#f8efe2'],noel:['#fff8e9','#7a1f2b'],'nouvel-an':['#f1d99c','#0f1b30'],naissance:['#4f6277','#e8f0f6'],reussite:['#fff8e9','#1f5a49'],'saint-valentin':['#fff4f4','#8b2f48'],remerciement:['#4a3f2c','#f6e9c9'],autre:['#fff8e9','#17243b']};
  const tone = {
    fr:{def:['Pour toi,','Avec affection, '],mariage:['Pour vous,','Avec tous mes vœux, '],noel:['Pour toi,','Avec mes meilleurs vœux, '],'nouvel-an':['Pour toi,','Avec mes meilleurs vœux, '],reussite:['Bravo,','Avec fierté, '],'saint-valentin':['Pour toi,','Avec tout mon amour, '],remerciement:['Pour toi,','Avec gratitude, ']},
    en:{def:['For you,','With love, '],mariage:['For you both,','With best wishes, '],noel:['For you,','With warm wishes, '],'nouvel-an':['For you,','With warm wishes, '],reussite:['Well done,','With pride, '],'saint-valentin':['For you,','With all my love, '],remerciement:['For you,','With gratitude, ']}
  };
  let colorsTouched = false;
  const params = new URLSearchParams(location.search);
  let language = params.get('lang') === 'en' ? 'en' : 'fr';
  let selectedTemplate = 'classic';
  let photoData = '';
  const category = $('category'), sender = $('sender'), recipient = $('recipient');
  const year = $('eventYear'), message = $('message'), suggestions = $('suggestions');
  const textColor = $('textColor'), backgroundColor = $('backgroundColor');
  const card = $('wishCard'), status = $('statusMessage');
  const templates = ['classic','floral','minimal','modern','frame','soft'];
  const placeholders = {fr:['Ex. : Amina','Ex. : David','Écrivez quelques mots qui viennent du cœur...'],en:['e.g. Amina','e.g. David','Write a few words from the heart...']};
  const labels = {
    fr:{anniversaire:'UNE PENSÉE POUR TOI',mariage:'FÉLICITATIONS',noel:'JOYEUX NOËL','nouvel-an':'BONNE ANNÉE',naissance:'BIENVENUE',reussite:'BRAVO POUR TA RÉUSSITE','saint-valentin':'AVEC TOUT MON AMOUR',remerciement:'MERCI DU FOND DU CŒUR',autre:'UNE PENSÉE POUR TOI'},
    en:{anniversaire:'A THOUGHT FOR YOU',mariage:'CONGRATULATIONS',noel:'MERRY CHRISTMAS','nouvel-an':'HAPPY NEW YEAR',naissance:'WELCOME LITTLE ONE',reussite:'WELL DONE','saint-valentin':'WITH ALL MY LOVE',remerciement:'THANK YOU',autre:'A THOUGHT FOR YOU'}
  };
  const templateNames = {fr:['Classique','Délicat','Minimaliste','Moderne','Encadré','Pastel'],en:['Classic','Delicate','Minimal','Modern','Framed','Pastel']};

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    store('wishora-theme', theme);
    const btn = $('themeToggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? (language === 'fr' ? 'Mode clair' : 'Light mode') : (language === 'fr' ? 'Mode sombre' : 'Dark mode');
      btn.setAttribute('aria-label', btn.textContent);
    }
  }
  function setLanguage(lang) {
    language = lang === 'en' ? 'en' : 'fr';
    document.documentElement.lang = language;
    document.querySelectorAll('[data-fr][data-en]').forEach(el => {
      const value = el.dataset[language];
      if (value !== undefined) el.innerHTML = value;
    });
    $('creatorTitle').innerHTML = language === 'fr' ? 'Créons votre <em>carte.</em>' : "Let's create your <em>card.</em>";
    $('languageToggle').textContent = language === 'fr' ? 'EN' : 'FR';
    sender.placeholder = placeholders[language][0];
    recipient.placeholder = placeholders[language][1];
    message.placeholder = placeholders[language][2];
    document.querySelectorAll('.template-option small').forEach((el,i) => el.textContent = templateNames[language][i]);
    [...category.options].forEach((o,i)=>o.textContent=catNames[language][i]);
    $('cardPhoto').alt = language==='fr'?'Photo ajoutée à la carte':'Photo added to the card';
    populateSuggestions(); updatePreview(); applyTheme(document.documentElement.dataset.theme || 'light');
  }
  function populateYears() {
    const current = new Date().getFullYear(); year.innerHTML = '<option value="">—</option>';
    for (let y=current-1; y<=current+10; y++) { const o=document.createElement('option'); o.value=y; o.textContent=y; year.appendChild(o); }
  }
  function populateSuggestions() {
    const list = (window.WISHORA_MESSAGES[language] || window.WISHORA_MESSAGES.fr)[category.value] || [];
    suggestions.innerHTML = '';
    const first=document.createElement('option'); first.value=''; first.textContent=language==='fr'?'Choisir un message...':'Choose a message...'; suggestions.appendChild(first);
    list.forEach((text,index)=>{const o=document.createElement('option');o.value=String(index);o.textContent=text.length>90?text.slice(0,87)+'…':text;o.dataset.message=text;suggestions.appendChild(o);});
  }
  function updatePhotoPosition() {
    const img=$('cardPhoto');
    img.style.objectPosition=`${$('photoX').value}% ${$('photoY').value}%`;
    img.style.transform=`scale(${$('photoZoom').value/100})`;
  }
  function updatePreview() {
    const cat=category.value;
    const to=recipient.value.trim() || (language==='fr'?'Votre proche':'Someone special');
    const from=sender.value.trim() || (language==='fr'?'Votre prénom':'Your name');
    const other=$('otherEvent').value.trim(), t=tone[language][cat]||tone[language].def;
    $('cardCategory').textContent=(cat==='autre'&&other)?other.toUpperCase():(labels[language][cat]||labels[language].autre);
    $('cardTitle').innerHTML=`${t[0]}<br><em>${escapeHTML(to)}</em>`;
    $('cardMessage').textContent=message.value.trim() || (window.WISHORA_MESSAGES[language][cat]||[])[0] || '';
    $('cardSignature').textContent=t[1]+from;
    $('cardYear').textContent=year.value || '';
    card.style.setProperty('--card-bg',backgroundColor.value);
    card.style.setProperty('--card-text',textColor.value);
    card.dataset.category=cat;
    $('charCount').textContent=message.value.length;
    $('photoWrap').classList.toggle('visible',Boolean(photoData));
    $('photoControls').classList.toggle('field-hidden',!photoData);
    if(photoData && $('cardPhoto').src!==photoData) $('cardPhoto').src=photoData;
    updatePhotoPosition(); saveDraft();
    $('otherField').classList.toggle('field-hidden',cat!=='autre');
    $('yearField').classList.toggle('field-hidden',!['nouvel-an','noel'].includes(cat));
  }
  function escapeHTML(value) { return value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function selectTemplate(name) {
    if(!templates.includes(name)) return;
    selectedTemplate=name;
    card.classList.remove(...templates.map(t=>'template-'+t)); card.classList.add('template-'+name);
    document.querySelectorAll('.template-option').forEach(btn=>btn.classList.toggle('selected',btn.dataset.template===name));
  }
  function saveDraft() {
    store('wishora-draft', JSON.stringify({sender:sender.value,recipient:recipient.value,message:message.value,other:$('otherEvent').value,template:selectedTemplate,tc:textColor.value,bc:backgroundColor.value,touched:colorsTouched}));
  }
  function applyPalette() { if(colorsTouched) return; const p=palettes[category.value]||palettes.autre; textColor.value=p[0]; backgroundColor.value=p[1]; }
  function restoreDraft() {
    let d={}; try{d=JSON.parse(load('wishora-draft')||'{}');}catch{}
    sender.value=d.sender||''; recipient.value=d.recipient||''; message.value=d.message||''; $('otherEvent').value=d.other||'';
    colorsTouched=Boolean(d.touched); if(colorsTouched&&d.tc&&d.bc){textColor.value=d.tc;backgroundColor.value=d.bc;} else applyPalette();
    selectTemplate(templates.includes(d.template)?d.template:'classic');
  }
  function showStatus(text,error=false) { status.textContent=text; status.style.color=error?'#c45a5a':'#43845e'; }
  async function makeCardBlob() {
    if(!window.html2canvas) throw new Error('html2canvas unavailable');
    if(photoData && $('cardPhoto').decode) { try { await $('cardPhoto').decode(); } catch {} }
    if(document.fonts?.ready) { try { await document.fonts.ready; } catch {} }
    const canvas=await html2canvas(card,{scale:2,backgroundColor:null,useCORS:true});
    return await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  }
  category.addEventListener('change',()=>{populateSuggestions();applyPalette();updatePreview();});
  [textColor,backgroundColor].forEach(el=>el.addEventListener('input',()=>{colorsTouched=true;}));
  $('clearPhoto').addEventListener('click',()=>{photoData='';$('photoUpload').value='';$('cardPhoto').removeAttribute('src');updatePreview();});
  [sender,recipient,year,message,textColor,backgroundColor,$('otherEvent')].forEach(el=>el.addEventListener('input',updatePreview));
  suggestions.addEventListener('change',()=>{const o=suggestions.options[suggestions.selectedIndex];if(o?.dataset.message)message.value=o.dataset.message;updatePreview();});
  document.querySelectorAll('.template-option').forEach(btn=>btn.addEventListener('click',()=>selectTemplate(btn.dataset.template)));
  ['photoZoom','photoX','photoY'].forEach(id=>$(id).addEventListener('input',updatePhotoPosition));
  $('photoUpload').addEventListener('change',e=>{
    const file=e.target.files[0]; if(!file){photoData='';updatePreview();return;}
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)){showStatus(language==='fr'?'Format non accepté. Utilisez JPG, PNG ou WebP.':'Unsupported format. Use JPG, PNG or WebP.',true);e.target.value='';return;}
    if(file.size>4*1024*1024){showStatus(language==='fr'?'Image trop volumineuse (maximum 4 Mo).':'Image is too large (maximum 4 MB).',true);e.target.value='';return;}
    const reader=new FileReader(); reader.onload=()=>{photoData=reader.result;$('photoZoom').value=100;$('photoX').value=50;$('photoY').value=50;$('cardPhoto').onload=()=>{updatePreview();showStatus('');};$('cardPhoto').src=photoData;if($('cardPhoto').complete) {updatePreview();showStatus('');}}; reader.readAsDataURL(file);
  });
  // Dragging the image changes its crop position directly in the card preview.
  const photoWrap=$('photoWrap'); let drag=null;
  photoWrap.addEventListener('pointerdown',e=>{if(!photoData)return;drag={x:e.clientX,y:e.clientY,px:+$('photoX').value,py:+$('photoY').value,w:photoWrap.clientWidth||140,h:photoWrap.clientHeight||100};photoWrap.setPointerCapture(e.pointerId);});
  photoWrap.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;$('photoX').value=Math.round(Math.max(0,Math.min(100,drag.px-dx/drag.w*100)));$('photoY').value=Math.round(Math.max(0,Math.min(100,drag.py-dy/drag.h*100)));updatePhotoPosition();});
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>photoWrap.addEventListener(ev,()=>drag=null));
  $('downloadBtn').addEventListener('click',async()=>{
    showStatus(language==='fr'?'Préparation de votre carte...':'Preparing your card...');
    try{const blob=await makeCardBlob();if(!blob)throw new Error('PNG unavailable');const a=document.createElement('a');a.download=`wishora-${category.value}.png`;a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);showStatus(language==='fr'?'Votre carte a été téléchargée.':'Your card has been downloaded.');}
    catch{showStatus(language==='fr'?'Impossible de générer l’image. Vérifiez votre connexion et réessayez.':'Could not generate the image. Check your connection and try again.',true);}
  });
  $('shareBtn').addEventListener('click',async()=>{
    try{
      const blob=await makeCardBlob();if(!blob)throw new Error('PNG unavailable');
      const file=new File([blob],`wishora-${category.value}.png`,{type:'image/png'});
      if(navigator.canShare && navigator.canShare({files:[file]})){await navigator.share({files:[file],title:language==='fr'?'Ma carte Wishora':'My Wishora card'});showStatus(language==='fr'?'Carte partagée.':'Card shared.');}
      else {const a=document.createElement('a');a.download=file.name;a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);showStatus(language==='fr'?'Le partage direct n’est pas disponible ici : votre carte a été téléchargée. Vous pouvez joindre le PNG à votre message.':'Direct sharing is unavailable here: your card was downloaded. You can attach the PNG to your message.');}
    }catch(err){if(err.name!=='AbortError')showStatus(language==='fr'?'Le partage n’a pas pu être lancé.':'Sharing could not be started.',true);}
  });
  $('languageToggle').addEventListener('click',()=>setLanguage(language==='fr'?'en':'fr'));
  $('themeToggle').addEventListener('click',()=>applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
  const initialCategory=params.get('cat'); if(initialCategory && [...category.options].some(o=>o.value===initialCategory))category.value=initialCategory;
  populateYears(); if(params.get('year'))year.value=params.get('year');
  populateSuggestions(); restoreDraft();
  applyTheme(load('wishora-theme')||'light'); setLanguage(language);
  $('currentYear').textContent=new Date().getFullYear(); updatePreview();
})();
