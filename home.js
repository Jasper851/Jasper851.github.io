const labels = {
  home:["Home","主页"], projects:["Projects","项目"], selected:["Selected Projects","精选项目"],
  view:["View projects","浏览项目"], back:["Back to top ↑","返回顶部 ↑"],
  split:["Photo coverage · drag to compare","实景占比 · 左右拖动对比"],
  cloud:["Weiming Lake","未名湖"], credits:["Scene references ↗","实景参考 ↗"],
  reset:["Reset view","恢复初始视角"],
  expand:["Expand scene","放大场景"],close:["Close","关闭"],theme:["Toggle theme","切换主题"],
  open:["Open project ↗","访问项目 ↗"],
  help:["Weiming Lake and Boya Pagoda. Rotate with arrow keys. Home resets the view.","未名湖与博雅塔，方向键旋转，Home 键复位。"]
};
const $ = id => document.getElementById(id);
const scene = document.querySelector(".scene");
const dialog = document.querySelector("dialog");
let lang = Number(localStorage.getItem("language")==="zh");
const local = pair => pair[lang] || pair[0];
function element(tag, text, url) {
  const node = document.createElement(tag);
  if(text) node.textContent = text;
  if(url) node.href = url;
  return node;
}
function projectContent(item, expanded) {
  const media = element(item.image ? "img" : "canvas");
  if(item.image) {media.src=item.image;media.alt=""}
  else cover(media,item.art);
  const body=element("div");
  const title=element("h3",local(item.title));
  body.append(title,element("p",local(item.summary)));
  if(expanded) {
    title.id="detail-title";
    dialog.setAttribute("aria-labelledby",title.id);
    if(item.detail) body.append(element("p",local(item.detail)));
    if(item.url) body.append(element("a",local(labels.open),item.url));
  } else {
    title.append(element("span","↗"));
  }
  return [media,body];
}
function showProjects(){
  $("grid").replaceChildren();
  for(const item of profile.projects){
    const card=element("article");
    card.className="project";
    card.append(...projectContent(item,false));
    const button=element("button");
    button.ariaLabel=local(item.title);
    button.setAttribute("aria-haspopup","dialog");
    button.onclick=()=>{
      $("detail").replaceChildren(...projectContent(item,true));
      dialog.showModal();
    };
    card.append(button);
    $("grid").append(card);
  }
}
$("close").onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
let copyTimer;
$("email").onclick=async ()=>{
  const status=$("copy-status");
  clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(profile.email);
    status.textContent=lang?"邮箱已复制":"Email copied";
    copyTimer=setTimeout(()=>{status.textContent=""},2200);
  } catch {
    status.replaceChildren(lang?"请手动复制：":"Copy manually: ",element("span",profile.email));
  }
};
function render() {
  document.documentElement.lang=lang?"zh-CN":"en";
  document.title=$("brand").textContent=$("foot").textContent=profile.brand;
  $("language").textContent=lang?"EN":"中";
  $("language").ariaLabel=lang?"Switch to English":"切换至中文";
  $("theme").ariaLabel=local(labels.theme);
  $("close").ariaLabel=local(labels.close);
  $("reset").title=$("reset").ariaLabel=local(labels.reset);
  $("split").ariaLabel=$("split").title=local(labels.split);
  $("cloud").ariaLabel=local(labels.help);
  $("expand").ariaLabel=local(labels[scene.classList.contains("large")?"close":"expand"]);
  document.querySelectorAll("[data-label]").forEach(el=>el.textContent=local(labels[el.dataset.label]));
  for(const key of ["name","location","bio"]) $(key).textContent=local(profile[key]);
  $("email").hidden=!profile.email;
  $("email").title=$("email").ariaLabel=(lang?"复制邮箱地址":"Copy email address")+" · "+profile.email;
  $("copy-status").textContent="";
  $("github").hidden=!profile.github;
  $("github").href=profile.github;
  $("github").title=$("github").ariaLabel="GitHub · "+profile.github;
  showProjects();
}
const moon=$("theme").innerHTML;
function theme(dark){
  document.documentElement.classList.toggle("dark",dark);
  $("theme").ariaPressed=String(dark);
  $("theme").innerHTML=dark?"☀":moon;
  lake.draw();
}
$("theme").onclick=()=>{
  const dark=!document.documentElement.classList.contains("dark");
  localStorage.setItem("theme",dark?"dark":"light");theme(dark);
};
$("language").onclick=()=>{lang=1-lang;localStorage.setItem("language",lang?"zh":"en");render()};
function expand(){
  const active=scene.classList.toggle("large");
  $("expand").ariaLabel=local(labels[active?"close":"expand"]);
  $("expand").ariaExpanded=String(active);
  lake.resize();
  document.querySelectorAll("header,.intro,#projects,footer").forEach(el=>el.inert=active);
  (active?$("cloud"):$("expand")).focus({preventScroll:true});
}
$("expand").onclick=expand;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&scene.classList.contains("large"))expand()});
const navigation = document.querySelectorAll("nav a");
function highlight(){
  const atBottom=scrollY>0 && innerHeight+scrollY>=document.documentElement.scrollHeight-2;
  const fits=document.documentElement.scrollHeight<=innerHeight;
  const inProjects=fits ? location.hash==="#projects" : atBottom || $("projects").getBoundingClientRect().top<innerHeight*.35;
  const active=inProjects?"#projects":"#top";
  for(const a of navigation) a.classList.toggle("active",a.hash===active);
}
addEventListener("scroll",highlight);
addEventListener("hashchange",highlight);
addEventListener("resize",highlight);
render();
theme(localStorage.getItem("theme")==="dark");
highlight();
