'use strict';
// Tout le traitement reste dans le navigateur, y compris les fichiers produits.
let pdfUrl = null;
const output = document.getElementById('exportStatus');
const links = document.getElementById('pdfLinks');
function invalidatePdf() {
  if (pdfUrl) URL.revokeObjectURL(pdfUrl);
  pdfUrl = null;
  links.hidden = true;
}
document.getElementById('questions').addEventListener('change', invalidatePdf);
document.querySelector('.reflection').addEventListener('input', invalidatePdf);
document.getElementById('reset').addEventListener('click', () => {
  // Do not hide a valid export if reset was cancelled; hiding is harmless either way.
  invalidatePdf();
});
function buildPdf() {
  if (!window.jspdf || !window.CHALVIN_FONT) throw new Error('La bibliothèque PDF n’a pas pu être chargée. Rechargez la page dans Safari.');
  const doc = new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
  doc.addFileToVFS('Lato-Regular.ttf',window.CHALVIN_FONT);
  doc.addFont('Lato-Regular.ttf','Lato','normal');
  doc.setFont('Lato');
  const margin=17, bottom=280, width=176;
  let y=20;
  function text(value,size=10,after=1) {
    doc.setFontSize(size);
    // Long reflections paginate line by line, not merely by paragraph.
    const lineHeight=size*0.43;
    for (const paragraph of String(value).split('\n')) {
      const lines = doc.splitTextToSize(paragraph || ' ',width);
      for (const line of lines) {
        if(y+lineHeight>bottom){doc.addPage(); y=20;}
        doc.text(line,margin,y);
        y+=lineHeight;
      }
    }
    y+=after;
  }
  text('Autodiagnostic de Chalvin',18,3);
  text('Document personnel — exercice d’auto-observation, pas un diagnostic.',10,4);
  const answered=Array.from({length:60},(_,i)=>state.answers[i+1]).filter(x=>x==='vrai'||x==='faux').length;
  text('Réponses : '+answered+' / 60',12,3);
  text('Résultats',14,2);
  if(answered===60) {
    for(const [name,items] of Object.entries(categories)) text(name+' : '+items.reduce((sum,n)=>sum+(state.answers[n]==='vrai'?1:0),0)+' / 15',11,0);
  } else text('Questionnaire incomplet : les scores ne sont pas calculés.',10,2);
  y+=4;
  text('Pour prolonger votre réflexion',14,2);
  for(const id of ['r1','r2','r3']) {
    text(document.querySelector('label[for="'+id+'"]').textContent,11,0);
    text(state.reflections[id] || 'Non renseigné',10,3);
  }
  text('Détail des réponses',14,2);
  questions.forEach((question,i)=>{
    const answer=state.answers[i+1];
    const label=answer==='vrai'?'Plutôt vrai':answer==='faux'?'Plutôt faux':'Sans réponse';
    text((i+1)+'. '+question+' — '+label,10,1);
  });
  text('Source : Chalvin, D. (1995). L’affirmation de soi : connaissance du problème, applications pratiques. ESF.',9,1);
  return doc.output('blob');
}
window.chalvinBuildPdf=buildPdf;
document.getElementById('pdf').addEventListener('click',()=>{
  try {
    invalidatePdf();
    pdfUrl=URL.createObjectURL(buildPdf());
    document.getElementById('pdfDownload').href=pdfUrl;
    document.getElementById('pdfOpen').href=pdfUrl;
    links.hidden=false;
    output.textContent='Votre PDF est prêt. Utilisez l’un des liens ci-dessous pour l’enregistrer.';
  } catch(error) {
    console.error(error);
    output.textContent='Impossible de créer le PDF : '+error.message;
  }
});
function downloadBlob(blob,filename) {
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=filename;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
document.getElementById('backup').addEventListener('click',()=>{
  try {
    downloadBlob(new Blob([JSON.stringify({format:'chalvin-v1',answers:state.answers,reflections:state.reflections},null,2)],{type:'application/json'}),'chalvin_sauvegarde.json');
    output.textContent='Sauvegarde créée sur cet appareil. Ce fichier contient vos réponses personnelles : conservez-le en lieu sûr.';
  } catch(error) {output.textContent='Sauvegarde impossible : '+error.message;}
});
document.getElementById('restore').addEventListener('click',()=>document.getElementById('backupFile').click());
document.getElementById('backupFile').addEventListener('change',async event=>{
  const file=event.target.files[0]; if(!file)return;
  try {
    if(file.size>1024*1024)throw new Error('Fichier trop volumineux.');
    const data=JSON.parse(await file.text());
    if(!data || data.format!=='chalvin-v1' || !data.answers || typeof data.answers!=='object' || !data.reflections || typeof data.reflections!=='object')throw new Error('Format de sauvegarde non reconnu.');
    const answers={}, reflections={};
    for(let i=1;i<=60;i++)if(data.answers[i]==='vrai'||data.answers[i]==='faux')answers[i]=data.answers[i];
    for(const id of ['r1','r2','r3'])if(typeof data.reflections[id]==='string')reflections[id]=data.reflections[id];
    if(!confirm('Remplacer les réponses actuellement enregistrées par cette sauvegarde ?'))return;
    state={answers,reflections};
    document.querySelectorAll('input[type=radio]').forEach(el=>{el.checked=answers[el.name.slice(1)]===el.value});
    ['r1','r2','r3'].forEach(id=>{document.getElementById(id).value=reflections[id]||''});
    save();render();invalidatePdf();output.textContent='Sauvegarde importée sur cet appareil.';
  } catch(error) {output.textContent='Import impossible : '+error.message;}
  finally {event.target.value='';}
});
