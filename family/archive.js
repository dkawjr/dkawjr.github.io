const people={
ear:['Earleen Simmons','Maternal grandmother','s','Kim’s mother in the Georgetown branch. We’re looking for how Earleen spelled her name and whether Simmons was her surname at birth.','kim'],
unknown:['Name unknown','Maternal grandfather','s','A relative recalls the name Joseph, which could be a first name or surname. The family remembers a possible connection to the Guyana Defence Force. His identity and service remain open questions.','kim'],
gwen:['Gwendolyn Williams','Paternal grandmother','w','Known as Gwen. Naomi’s daughter and Betty’s sister, she passed the Williams name to her son Darnell Keith.','naomi betty dad'],
larry:['Larry Davis','Paternal grandfather','d','Darnell Keith’s birth father, according to family testimony. The family remembers Larry as a veteran and thinks he served in Vietnam. We have no verified service record yet. A hometown, middle initial or unit would help.','dad'],
kim:['Kim Charlene Williams','Mother','s','Born Kim Charlene Simmons in Georgetown, British Guiana. Kim lived in Greenville, South Carolina and attended both Holmes College of the Bible and the West Indies School of Theology.','ear unknown deb mit troy me'],
dad:['Darnell Keith Williams','Father','w','Gwen’s son remembers his great-grandmother Mattie and growing up close to his cousins. His recollections helped us trace the Williams surname through Gwen and Naomi. He attended Holmes College of the Bible.','gwen larry jason me'],
me:['Darnell Keith Adrian Williams','Family storyteller','s','Born in Columbus, Ohio. This archive began with questions about the people behind the family names, a few Ancestry screenshots and messages from Dad.','kim dad'],
jason:['Jason Williams','Uncle · Dad’s brother','w','About five years younger than Darnell Keith. A message mentions an Uncle Jay. We’re checking whether that was Jason.','dad'],
deb:['Debbie Thompson','Mom’s sibling','s','One of the siblings Kim’s family remembers. We would love to add a story about their childhood.','kim mit troy'],
mit:['Mitchin Simmons','Mom’s sibling','s','One of Kim’s siblings. We’re looking for family memories and the spelling used in school records.','kim deb troy'],
troy:['Troy Simmons','Mom’s sibling','s','Part of Kim’s large family. A photo with the siblings’ names would help fill in this branch.','kim deb mit'],
naomi:['Naomi Williams','Great-grandmother','w','Mother of Gwendolyn and Betty. Family members remember her brother as Uncle Bud and her sister as Mattie Francis. A 1978 obituary mentioning a daughter named Betty may be hers.','mattie will gwen betty bud francis'],
betty:['Betty','Great-aunt','w','Gwen’s sister and one of the family’s storytellers. Betty shared what she knew about Mattie Jenkins’s parents.','naomi gwen'],
mattie:['Mattie Jenkins Williams','2nd great-grandmother','w','Family members remember her birth name as Jenkins. Two Cleveland notices appear to describe her January 1972 funeral. Her great-grandson Darnell remembers a childhood photograph with her.','will naomi bud francis'],
will:['William Williams','2nd great-grandfather','w','Known as Willie. The family remembers him as Mattie’s husband and the father of Naomi, Willie Jr. and Mattie Francis. The older generations suggested by online trees are still under review.','mattie naomi bud francis'],
bud:['Willie Williams Jr.','Great-granduncle','w','Everyone called him Uncle Bud. His wife was Evelyn. The family remembers their children William Harvey, Ella, Brenda and a cousin known as Puttin’. Family testimony places Bud’s death in 1992.','naomi francis mattie will'],
francis:['Mattie Francis Williams','Great-grandaunt','w','Naomi’s sister died young, according to family recollections. Her name may also have been written Frances.','naomi bud mattie will']
}
const $=s=>document.querySelector(s),diagram=$('#diagram'),modal=$('#modal'),content=$('#content')
function card(id,extra=''){
 const [n,r,c]=people[id],a=n.split(' ')
 return '<button class="person '+c+' '+extra+'" data-id="'+id+'"><span class="plus" aria-hidden="true">+</span><span class="mark" aria-hidden="true">'+(id==='unknown'?'?':a[0][0]+a.at(-1)[0])+'</span><span class="name">'+n+'</span><span class="rel">'+r+'</span></button>'
}
const branches=['','will mattie naomi bud francis gwen betty dad jason me','ear unknown kim deb mit troy me','larry dad me']
function draw(i){
 document.querySelectorAll('.group button').forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);b.onclick=()=>draw(j)})
 diagram.innerHTML=i?'<div class="leaf">'+branches[i].split(' ').map(id=>card(id)).join('')+'</div>':
 '<div class="row"><div class="pair">'+card('ear')+card('unknown')+'</div><div class="pair">'+card('gwen')+card('larry')+'</div></div><div class="row parents">'+card('kim')+card('dad')+'</div>'+card('me','me')
}
draw(0)
function show(html){
 content.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 $('#close').focus()
}
function profile(id){
 const [n,r,c,story,ids]=people[id]
 show('<div class="kicker">'+r+'</div><h2 id="title">'+n+'</h2><p>'+story+'</p><p class="kicker">Family connections</p><div class="actions">'+ids.split(' ').map(k=>'<button class="pill" data-id="'+k+'">'+people[k][0]+'</button>').join('')+'</div><div class="actions"><button class="pill solid" id="remember">Share a memory →</button></div>')
 $('#remember').onclick=()=>memory(n)
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b)profile(b.dataset.id)})
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
$('#share').onclick=()=>memory('')
function memory(name){
 show('<div class="kicker">Our family archive</div><h2 id="title">Share a memory</h2><p>Write a story or correction, then send it to Darnell in your usual messaging app. Nothing is posted or saved here.</p><textarea aria-label="Your memory" rows="5" placeholder="Who was there? What do you remember?">'+(name?'About '+name+' — ':'')+'</textarea><div class="actions"><button class="pill solid" id="copy">Copy message</button>'+(navigator.share?'<button class="pill" id="send">Share via…</button>':'')+'</div><p role="status"></p>')
 const field=$('textarea'),msg=$('[role=status]')
 async function send(copy){
  if(!field.value.trim()||field.value.trim().endsWith('—')){msg.textContent='Add your memory first.';field.focus();return}
  try{if(copy){await navigator.clipboard.writeText(field.value);msg.textContent='Copied. Paste it into a message to Darnell.'}else await navigator.share({text:field.value})}
  catch(e){if(e.name!=='AbortError'){field.select();msg.textContent='Copy the selected text and send it to Darnell.'}}
 }
 $('#copy').onclick=()=>send(true)
 if($('#send'))$('#send').onclick=()=>send(false)
}
