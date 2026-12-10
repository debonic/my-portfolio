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
  {"category": "Inquiries and booking", "name": "Availability inquiry", "body": "Hello [first name],\n\nI can check those dates. What are your check-in and checkout dates, and how many people are staying?"},
  {"category": "Inquiries and booking", "name": "Guest count update", "body": "Hello [first name],\n\nCan you update the guest count on your reservation? The booking platform will show any change to the price before you confirm."},
  {"category": "Inquiries and booking", "name": "Longer stay inquiry", "body": "Hello [first name],\n\nI can check whether [property alias] is available for that length of stay. What move-in and move-out dates are you looking at?"},
  {"category": "Inquiries and booking", "name": "Booking request pending", "body": "Hello [first name],\n\nI received your booking request for [dates]. I’m checking [item] and will update you here once I know more."},
  {"category": "Inquiries and booking", "name": "Pet request", "body": "Hello [first name],\n\nCould you tell me a little more about the pet you’re bringing? I’ll check the property’s pet policy before confirming."},
  {"category": "Inquiries and booking", "name": "Accessibility question", "body": "Hello [first name],\n\nThanks for checking. Which feature do you need, such as step-free entry or a specific doorway width? I’ll confirm it rather than guess."},
  {"category": "Pre-arrival", "name": "Early check-in request", "body": "Hello [first name],\n\nCheck-in starts at [time]. I’ll check whether the home is ready earlier and let you know once I can confirm."},
  {"category": "Pre-arrival", "name": "Luggage drop-off request", "body": "Hello [first name],\n\nI’ll check whether bag drop is available for your arrival. What time are you hoping to drop off your bags?"},
  {"category": "Pre-arrival", "name": "Arrival instructions", "body": "Hello [first name],\n\nCheck-in starts at [time]. You’ll find the arrival steps in [approved guest portal]. Message me here if you get stuck."},
  {"category": "Pre-arrival", "name": "Arrival time check", "body": "Hello [first name],\n\nWhat time do you expect to arrive? A rough estimate is fine."},
  {"category": "Pre-arrival", "name": "Verification reminder", "body": "Hello [first name],\n\nIt looks like [verification step] is still pending. Please complete it through [approved guest portal] and let me know if the link isn’t working."},
  {"category": "Pre-arrival", "name": "Parking clarification", "body": "Hello [first name],\n\nI’m checking which parking space goes with your stay. I’ll follow up once I can point you to the right spot."},
  {"category": "Check-in and access", "name": "Can’t open the door", "body": "Hello [first name],\n\nI’m sorry you’re stuck outside. Are you at the entrance pictured in your arrival instructions, and what happens when you try the keypad? Please don’t post the code in this chat."},
  {"category": "Check-in and access", "name": "Can’t find the entrance", "body": "Hello [first name],\n\nCan you tell me what you see where you’re standing? I’ll match it against the arrival photos and guide you to the right entrance."},
  {"category": "Check-in and access", "name": "Ready for check-in", "body": "Hello [first name],\n\nThe team confirmed the home is ready. You can check in now using the instructions in [approved guest portal]."},
  {"category": "Check-in and access", "name": "Home not ready yet", "body": "Hello [first name],\n\nI’m sorry the home isn’t ready yet. I’m checking with the team now and will update you as soon as we have a confirmed time."},
  {"category": "Check-in and access", "name": "Gate or garage access", "body": "Hello [first name],\n\nI’ll check the gate instructions for your specific parking spot. Are you at the entry shown in the arrival guide?"},
  {"category": "Check-in and access", "name": "Access issue resolved?", "body": "Hello [first name],\n\nWere you able to get inside? If the door still isn’t opening, let me know what the keypad shows and I’ll follow up."},
  {"category": "During the stay", "name": "Wi-Fi help", "body": "Hello [first name],\n\nCould you check the network name in [approved guest portal]? If it’s missing or won’t connect, tell me what you see on your device."},
  {"category": "During the stay", "name": "Extra towels or linen", "body": "Hello [first name],\n\nI’ll check what’s available for your stay. How many extra [towels or linens] do you need?"},
  {"category": "During the stay", "name": "Supplies running low", "body": "Hello [first name],\n\nWhich supplies are you short on? I’ll check what we can provide and where to find it."},
  {"category": "During the stay", "name": "Appliance instructions", "body": "Hello [first name],\n\nWhich appliance are you using, and what’s on the display? I’ll check the instructions for this home."},
  {"category": "During the stay", "name": "Trash and recycling", "body": "Hello [first name],\n\nI’ll confirm where trash and recycling go at this property. Are you asking about the bins or the pickup schedule?"},
  {"category": "During the stay", "name": "Amenity location", "body": "Hello [first name],\n\nWhich amenity are you looking for? I’ll check the home guide and point you to the right spot."},
  {"category": "Maintenance and cleaning", "name": "Maintenance follow-up", "body": "Hello [first name],\n\nI’m sorry this interrupted your stay. I’ve flagged [issue] with the team and will update you as soon as I have a confirmed next step."},
  {"category": "Maintenance and cleaning", "name": "Sink not draining", "body": "Hello [first name],\n\nI’m sorry the sink isn’t draining. Please avoid using it for now. Is this just the kitchen sink, or are other drains affected too?"},
  {"category": "Maintenance and cleaning", "name": "Heat or AC isn’t working", "body": "Hello [first name],\n\nI’m sorry the temperature is uncomfortable. What does the thermostat show, and what temperature is it set to? I’ll share that with the team."},
  {"category": "Maintenance and cleaning", "name": "Cleaning concern on arrival", "body": "Hello [first name],\n\nI’m sorry you arrived to find that. Which room or area needs attention? A photo would help if it’s easy to send."},
  {"category": "Maintenance and cleaning", "name": "Water leak report", "body": "Hello [first name],\n\nI’m sorry about the leak. Please keep clear of any wet electrical areas. Where is the water coming from, and is it still flowing? I’ll flag this for the team."},
  {"category": "Maintenance and cleaning", "name": "Permission to enter", "body": "Hello [first name],\n\nWould you prefer the team to stop by while you’re there, or may they enter if you’re out? I’ll confirm the timing once it’s scheduled."},
  {"category": "Rules and escalations", "name": "Noise complaint from guest", "body": "Hello [first name],\n\nI’m sorry the noise is disturbing your stay. Where does it seem to be coming from, and when did it start? I’ll check what we can do."},
  {"category": "Rules and escalations", "name": "Quiet-hours reminder", "body": "Hello [first name],\n\nA quick heads-up: quiet hours at this property are [hours]. Please keep music and outdoor noise down during that time."},
  {"category": "Rules and escalations", "name": "Smoking policy question", "body": "Hello [first name],\n\nI’ll confirm this property’s smoking rules and let you know whether there’s a designated outdoor area."},
  {"category": "Rules and escalations", "name": "Extra visitors request", "body": "Hello [first name],\n\nHow many visitors are you expecting, and will anyone stay overnight? I’ll check the property’s occupancy and visitor rules before confirming."},
  {"category": "Rules and escalations", "name": "Party or event inquiry", "body": "Hello [first name],\n\nCan you share the group size and what you’re planning? I’ll check what this property allows before confirming anything."},
  {"category": "Rules and escalations", "name": "Damage reported by guest", "body": "Hello [first name],\n\nThanks for telling me. Can you share a quick photo if it’s safe to do so? I’ll let the team know."},
  {"category": "Reservation changes and payments", "name": "Date change request", "body": "Hello [first name],\n\nWhich new dates are you hoping for? I’ll check availability before you submit a change through the booking platform."},
  {"category": "Reservation changes and payments", "name": "Cancellation question", "body": "Hello [first name],\n\nI’ll check the policy attached to your reservation. If you’d like, tell me what changed so I can check what options are available."},
  {"category": "Reservation changes and payments", "name": "Refund request received", "body": "Hello [first name],\n\nI’ve received your refund request. I’ll review the booking details and confirm the available options before promising an outcome."},
  {"category": "Reservation changes and payments", "name": "Payment link not working", "body": "Hello [first name],\n\nPlease use only the payment link in the booking platform or approved guest portal. Tell me what error you see, but don’t share card details here."},
  {"category": "Reservation changes and payments", "name": "Fee breakdown request", "body": "Hello [first name],\n\nWhich charge would you like me to check? I’ll compare it with your booking breakdown and let you know what it covers."},
  {"category": "Reservation changes and payments", "name": "Receipt request", "body": "Hello [first name],\n\nI’ll check where the receipt is available for your booking. If the platform processed the payment, your receipt may be in the reservation details."},
  {"category": "Checkout and after the stay", "name": "Checkout reminder", "body": "Hello [first name],\n\nA quick reminder that checkout is at [time]. You’ll find the checkout steps in [approved guest portal]. Let me know if you have a question before you leave."},
  {"category": "Checkout and after the stay", "name": "Late checkout request", "body": "Hello [first name],\n\nI’ll check whether a later checkout is possible. What time are you hoping to leave? Please plan for the original checkout time until I confirm."},
  {"category": "Checkout and after the stay", "name": "Early departure notice", "body": "Hello [first name],\n\nThanks for letting me know. What time do you expect to leave? I’ll update the team."},
  {"category": "Checkout and after the stay", "name": "Confirm guest has left", "body": "Hello [first name],\n\nHave you already checked out, or are you still getting ready to leave? I’ll let the team know once the home is vacant."},
  {"category": "Checkout and after the stay", "name": "Lost item report", "body": "Hello [first name],\n\nCould you describe the item and where you last remember seeing it? I’ll ask the team to check and let you know what they find."},
  {"category": "Checkout and after the stay", "name": "Lost item found", "body": "Hello [first name],\n\nThe team found [item]. Would you prefer pickup or shipping if available? I’ll confirm the options before arranging either."},
  {"category": "Internal handoff and owners", "name": "Same-day turnover handoff", "body": "[Property alias] has an arrival at [time]. Readiness is [status]. [Owner or team] is checking [issue]; next shift should [next action]."},
  {"category": "Internal handoff and owners", "name": "Unresolved guest issue", "body": "[Property alias]: [issue] is still open. The guest was last updated at [time]. [Owner or team] is following up; next update is due [time]."},
  {"category": "Internal handoff and owners", "name": "Maintenance vendor ETA", "body": "Can you confirm the ETA for [issue] at [property alias]? Please flag any access requirements before arriving."},
  {"category": "Internal handoff and owners", "name": "Escalate to property manager", "body": "Could you review [issue] at [property alias]? The decision needed is [decision] by [time]. The guest has been told [confirmed update]."},
  {"category": "Internal handoff and owners", "name": "Owner update", "body": "Quick update on [property alias]: [confirmed fact]. [Owner or team] is handling [next action]. I’ll follow up once [specific milestone] is confirmed."},
  {"category": "Internal handoff and owners", "name": "End-of-shift recap", "body": "Completed: [items]. Still open: [items]. Next arrival at risk: [property alias or none]. Next shift owner: [role]. First action: [action]."},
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
function showReplies(selected = null, shouldLoad = false) {
  const select = by('templates');
  const terms = by('reply-search').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const chosen = selected === null ? select.value : String(selected);
  const groups = new Map();
  let count = 0, matching = false;
  replies.forEach((r,i)=>{
    const search = (r.category + ' ' + r.name + ' ' + r.body).toLowerCase();
    if (!terms.every(term=>search.includes(term))) return;
    count++;
    if (String(i)===chosen) matching=true;
    if (!groups.has(r.category)) {
      const group=document.createElement('optgroup');
      group.label=r.category;
      groups.set(r.category,group);
    }
    groups.get(r.category).append(new Option(r.name,String(i)));
  });
  const prompt = new Option(count ? 'Choose a saved reply' : 'No replies found','');
  select.replaceChildren(prompt,...groups.values());
  select.value = matching ? chosen : '';
  select.disabled = !count;
  by('reply-count').textContent = count + ' of ' + replies.length + ' replies';
  if (shouldLoad && matching) by('draft').value = replies[Number(chosen)].body;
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
  by('reply-search').value = '';
  showIssues(); showNotes(); showHandoff(); showReplies(6,true);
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
  const chosen = by('templates').value;
  if (chosen !== '') by('draft').value=replies[Number(chosen)].body;
});
by('reply-search').addEventListener('input',()=>showReplies());
saveForm.addEventListener('submit',(e)=>{
  e.preventDefault();
  const name=value(saveForm,'name'),body=by('draft').value.trim();
  if (!name||!body) {alertText('Give the reply a name and write a draft first.');return;}
  if (replies.length>=starterReplies.length+20) {alertText('You can save up to 20 custom replies per session.');return;}
  if (replies.some(x=>x.name.toLowerCase()===name.toLowerCase())) {alertText('That reply name is already in use.');return;}
  replies.push({name,body,category:'Your session replies'});dirty=true;saveForm.reset();by('reply-search').value='';showReplies(replies.length-1,true);alertText('Reply saved for this tab.');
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
