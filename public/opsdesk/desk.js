'use strict';

const by = (id) => document.getElementById(id);
const statusText = {open:'Open', waiting:'Waiting for update', done:'Resolved'};
const samples = [
  { property:'Juniper Loft', title:'Turnover readiness unconfirmed', owner:'Operations', action:'Confirm the unit is ready before messaging the guest.', arrival:'16:00', status:'waiting', blocker:true },
  { property:'Harbor House', title:'Guest asked about parking', owner:'Guest services', action:'Check the property notes and draft the parking instructions.', arrival:'17:00', status:'open', blocker:false },
  { property:'Cedar Flat', title:'Maintenance update still pending', owner:'Maintenance', action:'Confirm whether the repair is complete and record the result.', arrival:'', status:'open', blocker:false }
];
const sampleNotes = [
  {property:'Harbor House', note:'Parking is assigned by unit. Confirm the space before sending directions.'},
  {property:'Juniper Loft', note:'If readiness is still unconfirmed at handoff, keep it flagged for the next shift.'}
];
const starterReplies = [
  {name:'Early check-in request', body:'Hello [first name],\n\nCheck-in starts at [time]. I’ll check whether the home is ready earlier and let you know once I can confirm.'},
  {name:'Arrival instructions', body:'Hello [first name],\n\nCheck-in starts at [time]. The arrival instructions are in [approved guest portal]. If anything’s unclear when you arrive, message me here.'},
  {name:'Maintenance follow-up', body:'Hello [first name],\n\nI’m sorry this interrupted your stay. I’ve flagged [issue] with the team and I’ll update you as soon as I have a confirmed next step.'},
  {name:'Parking clarification', body:'Hello [first name],\n\nI’m checking the parking details for your stay so I can point you to the right space. I’ll follow up here once I’ve confirmed it.'},
  {name:'Checkout reminder', body:'Hello [first name],\n\nA quick reminder that checkout is at [time]. The checkout instructions are in [approved guest portal]. Let me know if you have a question before you head out.'}
];
let issues = [], notes = [], replies = [], mode = 'sample', id = 0, edit = null, dirty = false, timer;
const newId = (x) => ({...x,id:++id});
const issueForm = by('issue-form');
const noteForm = by('note-form');
const saveForm = by('save-form');
const value = (form, key) => form.elements.namedItem(key).value.trim();
const node = (tag, text, className) => {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
};
function alertText(text) {
  clearTimeout(timer);
  by('notice').textContent = text;
  timer = setTimeout(() => { by('notice').textContent = ''; }, 4400);
}
function btn(label, action, id, context) {
  const el = node('button',label,'secondary');
  el.type = 'button';
  el.dataset.action = action;
  el.dataset.id = id;
  el.setAttribute('aria-label',label + ': ' + context);
  return el;
}
const blocks = (x) => x.blocker && x.status !== 'done';
const sorted = () => [...issues].sort((a,b) =>
 Number(a.status === 'done') - Number(b.status === 'done') ||
 Number(blocks(b)) - Number(blocks(a)) ||
 (a.arrival || '99:99').localeCompare(b.arrival || '99:99') || a.id - b.id
);
function showIssues() {
  const list = sorted(), open = list.filter(x => x.status !== 'done').length;
  by('tally').textContent = open + ' open · ' + list.filter(blocks).length + ' flagged';
  const cards = list.map(x => {
    const card = node('article',null,'ticket');
    card.dataset.blocks = String(blocks(x));
    const top = node('div',null,'ticket-top'), title = node('div');
    title.append(node('p',x.property + (x.arrival ? ' · ' + x.arrival + ' local' : ''),'ticket-meta'), node('h3',x.title));
    const label = blocks(x) ? 'Check-in risk' : statusText[x.status];
    top.append(title, node('span',label,'flag'+(x.status==='done'?' safe':'')));
    const actions = node('div',null,'actions');
    actions.append(btn('Edit','edit',x.id,x.title),btn(x.status==='done'?'Reopen':'Mark resolved','status',x.id,x.title));
    card.append(top, node('p',x.owner + ' · ' + statusText[x.status] + '\nNext: ' + x.action,'ticket-next'), actions);
    return card;
  });
  by('issues').replaceChildren(...(cards.length ? cards : [node('p','No follow-ups yet. Add anything the next shift needs to act on.','empty')]));
}
function showNotes() {
  const list = notes.map(x => {
    const li = node('li',null,'note-row'), content = node('div');
    content.append(node('strong',x.property), node('p',x.note));
    li.append(content, btn('Remove note','remove',x.id,x.property));
    return li;
  });
  by('notes').replaceChildren(...(list.length ? list : [node('li','No notes yet.','muted')]));
}
function showHandoff() {
  const list = sorted(), opens = list.filter(x=>x.status!=='done');
  const lines = [mode==='sample'?'SHIFT HANDOFF (SAMPLE)':'SHIFT HANDOFF',
    opens.length + ' open · ' + list.filter(blocks).length + ' potential check-in blockers',''];
  if (!opens.length) lines.push('No open follow-ups recorded.');
  for (const x of opens) lines.push((blocks(x)?'[CHECK-IN RISK] ':'')+x.property+(x.arrival?' · arrival '+x.arrival+' local':'')+' | '+x.title,
    '  '+statusText[x.status]+' · Owner: '+x.owner,'  Next: '+x.action,'');
  const resolved = list.filter(x=>x.status==='done');
  if (resolved.length) lines.push('RESOLVED THIS SHIFT',...resolved.map(x=>'- '+x.property+': '+x.title),'');
  if (notes.length) lines.push('PROPERTY NOTES',...notes.map(x=>'- '+x.property+': '+x.note));
  by('handoff').value = lines.join('\n').trim();
}
function showReplies(selected=0) {
  by('templates').replaceChildren(...replies.map((r,i) => new Option(r.name,String(i))));
  by('templates').value = String(selected);
  by('draft').value = replies[selected].body;
}
function resetForm() {
  edit = null;
  issueForm.reset();
  by('submit-issue').textContent = 'Add follow-up';
  by('cancel-edit').hidden = true;
  by('issue-entry').querySelector('summary').textContent = 'Add a follow-up';
}
function reset(next) {
  if (dirty && !window.confirm('Replace this shift, including notes and saved replies added in this tab?')) return;
  mode = next;
  issues = (next==='sample'?samples:[]).map(newId);
  notes = (next==='sample'?sampleNotes:[]).map(newId);
  replies = starterReplies.map(x=>({...x}));
  dirty = false;
  resetForm(); noteForm.reset(); saveForm.reset();
  by('mode').textContent = next==='sample'?'Sample shift loaded':'Blank shift';
  showIssues(); showNotes(); showHandoff(); showReplies();
}
issueForm.addEventListener('submit',(e)=>{
  e.preventDefault();
  const record = {property:value(issueForm,'property'),title:value(issueForm,'title'),owner:value(issueForm,'owner'),action:value(issueForm,'action'),
    arrival:value(issueForm,'arrival'),status:value(issueForm,'status'),blocker:issueForm.elements.namedItem('blocker').checked};
  if (!record.property || !record.title || !record.owner || !record.action) {alertText('Add the property, issue, owner, and next action first.');return;}
  if (edit===null) {
    if (issues.length>=50) {alertText('This demo holds up to 50 follow-ups per shift.');return;}
    issues.push(newId(record)); alertText('Follow-up added.');
  } else {
    issues = issues.map(x=>x.id===edit?{...record,id:x.id}:x); alertText('Follow-up updated.');
  }
  dirty = true;
  resetForm(); showIssues(); showHandoff();
  by('issue-entry').open = false;
  by('issue-entry').querySelector('summary').focus();
});
by('issues').addEventListener('click',(e)=>{
  const b = e.target.closest('button[data-action]'); if (!b) return;
  const x = issues.find(x=>x.id===Number(b.dataset.id)); if (!x) return;
  if (b.dataset.action==='edit') {
    edit = x.id;
    for (const k of ['property','title','owner','action','arrival','status']) issueForm.elements.namedItem(k).value = x[k];
    issueForm.elements.namedItem('blocker').checked = x.blocker;
    by('issue-entry').open = true;
    by('issue-entry').querySelector('summary').textContent = 'Edit follow-up';
    by('submit-issue').textContent = 'Save changes'; by('cancel-edit').hidden = false;
    issueForm.elements.namedItem('title').focus();
  } else {
    x.status = x.status==='done'?'open':'done'; dirty = true;
    showIssues(); showHandoff();
    by('issues').querySelector('button[data-action="status"][data-id="'+x.id+'"]').focus();
    alertText(x.status==='done'?'Marked resolved.':'Follow-up reopened.');
  }
});
by('cancel-edit').addEventListener('click',()=>{resetForm();by('issue-entry').open=false;by('issue-entry').querySelector('summary').focus();});
noteForm.addEventListener('submit',(e)=>{
  e.preventDefault();
  const property=value(noteForm,'property'),note=value(noteForm,'note');
  if (!property||!note) {alertText('Add a property alias and a note first.');return;}
  if (notes.length>=30) {alertText('This demo holds up to 30 notes per shift.');return;}
  notes.push(newId({property,note}));dirty=true;noteForm.reset();showNotes();showHandoff();alertText('Note added.');
  noteForm.elements.namedItem('property').focus();
});
by('notes').addEventListener('click',(e)=>{
  const b=e.target.closest('button[data-action="remove"]');if(!b) return;
  notes=notes.filter(x=>x.id!==Number(b.dataset.id));dirty=true;showNotes();showHandoff();alertText('Note removed.');
  noteForm.elements.namedItem('property').focus();
});
by('templates').addEventListener('change',()=>{
  by('draft').value=replies[Number(by('templates').value)].body;
});
saveForm.addEventListener('submit',(e)=>{
  e.preventDefault();
  const name=value(saveForm,'name'),body=by('draft').value.trim();
  if (!name||!body) {alertText('Give the reply a name and write a draft first.');return;}
  if (replies.length>=20) {alertText('This demo holds up to 20 saved replies.');return;}
  if (replies.some(x=>x.name.toLowerCase()===name.toLowerCase())) {alertText('That reply name is already in use.');return;}
  replies.push({name,body});dirty=true;saveForm.reset();showReplies(replies.length-1);alertText('Reply saved for this tab.');
});
for (const button of document.querySelectorAll('[data-copy]')) button.addEventListener('click',async()=>{
  const src=by(button.dataset.copy); if(!src.value.trim()){alertText('There is nothing to copy yet.');return;}
  try {await navigator.clipboard.writeText(src.value);alertText(button.dataset.copy==='draft'?'Reply copied.':'Handoff copied.');}
  catch {src.focus();src.select();alertText('Text selected. Use your device’s Copy command.');}
});
by('download').addEventListener('click',()=>{
  const href=URL.createObjectURL(new Blob([by('handoff').value+'\n'],{type:'text/plain;charset=utf-8'}));
  const a=node('a');a.href=href;a.download=mode==='sample'?'sample-shift-handoff.txt':'shift-handoff.txt';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(href),1500);
});
by('sample').addEventListener('click',()=>reset('sample'));
by('blank').addEventListener('click',()=>reset('blank'));
for (const f of [issueForm,noteForm,by('draft')]) f.addEventListener('input',()=>{dirty=true;});
reset('sample');
