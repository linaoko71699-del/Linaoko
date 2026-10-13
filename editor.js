/* REPUBLIC CITY POLICE · 網站內建編輯器（網址後面加 #edit 才會載入） */
(function(){
'use strict';
if(window.RCPE) return;
var R=window.RCP;
if(!R){ alert('這個網頁還沒有加入編輯功能的版本'); return; }
window.RCPE=1;
var D=R.data;
var E={sel:null,hover:null,drag:null,editEl:null,preview:false,hist:[],hi:-1,down:[],imgN:0};
var IDB_NAME='rcp-editor', IDB_KEY='draft:'+location.pathname;

/* ---------- tiny helpers ---------- */
function $(s,r){return (r||document).querySelector(s);}
function el(tag,attrs,html){var e=document.createElement(tag);if(attrs)Object.keys(attrs).forEach(function(k){e.setAttribute(k,attrs[k]);});if(html!=null)e.innerHTML=html;return e;}
function clone(o){return JSON.parse(JSON.stringify(o));}
function r1(n){return Math.round(n*10)/10;}
function r2(n){return Math.round(n*100)/100;}
function unit(){return R.unit();}
function mode(){return R.mode();}
function theme(){return R.theme();}
function curPage(){return $('.page.active');}
function toast(msg,ms){var t=$('.rcpe-toast');t.textContent=msg;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(function(){t.style.display='none';},ms||2400);}
function rgb2hex(c){var m=String(c).match(/rgba?\(([^)]+)\)/);if(!m)return '#000000';var p=m[1].split(',').map(function(x){return parseFloat(x);});if(p.length>3&&p[3]===0)return '';return '#'+[0,1,2].map(function(i){return ('0'+Math.round(p[i]).toString(16)).slice(-2);}).join('');}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

/* ---------- styles ---------- */
var css='\
body.rcpe{padding-top:44px!important;-webkit-user-select:none;user-select:none}\
body.rcpe .page,body.rcpe header.masthead,body.rcpe nav{touch-action:none}\
html body [data-rcp-ui],html body [data-rcp-ui] *{font-family:"Noto Serif TC","PingFang TC","Microsoft JhengHei",sans-serif!important;letter-spacing:0!important;text-transform:none!important}\
.rcpe-bar{position:fixed;left:0;top:0;right:0;height:44px;background:#1C1C1C;color:#FBFAF5;z-index:100000;display:flex;align-items:center;gap:6px;padding:0 10px;font-size:13px;overflow-x:auto;white-space:nowrap}\
.rcpe-bar b.tag{background:#A6924A;color:#fff;padding:3px 8px;font-size:12px}\
.rcpe-bar button,.rcpe-panel button{background:#F2EFE6;color:#1C1C1C;border:1px solid #1C1C1C;padding:5px 10px;font-size:12px;cursor:pointer;border-radius:0}\
.rcpe-bar button{border-color:#FBFAF5}\
.rcpe-bar button:hover,.rcpe-panel button:hover{background:#A6924A;color:#fff}\
.rcpe-bar button.on,.rcpe-panel button.on{background:#A6924A;color:#fff}\
.rcpe-bar .sp{flex:1}\
.rcpe-bar .sep{width:1px;height:20px;background:#57554E;margin:0 4px}\
.rcpe-bar .st{font-size:12px;color:#B6B0A0}\
.rcpe-panel{position:fixed;right:10px;top:54px;width:272px;max-height:calc(100vh - 64px);overflow:auto;background:#F2EFE6;color:#1C1C1C;border:1px solid #1C1C1C;z-index:100000;font-size:12px;padding:12px}\
.rcpe-panel.hide{display:none}\
.rcpe-panel h4{margin:0 0 8px;padding-bottom:6px;border-bottom:1px solid #1C1C1C;font-size:13px}\
.rcpe-panel h5{margin:12px 0 6px;font-size:12px;color:#57554E}\
.rcpe-panel .g{display:grid;grid-template-columns:1fr 1fr;gap:6px}\
.rcpe-panel .g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}\
.rcpe-panel label{display:flex;flex-direction:column;gap:2px;color:#57554E}\
.rcpe-panel label.r{flex-direction:row;align-items:center;gap:6px;color:#1C1C1C}\
.rcpe-panel input[type=number],.rcpe-panel input[type=text],.rcpe-panel select{width:100%;border:1px solid #1C1C1C;background:#FBFAF5;padding:4px 6px;color:#1C1C1C;font-size:12px;border-radius:0}\
.rcpe-panel input[type=color]{width:100%;height:26px;border:1px solid #1C1C1C;background:#FBFAF5;padding:1px}\
.rcpe-panel .row{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}\
.rcpe-panel .mut{color:#57554E;line-height:1.7}\
.rcpe-panel .crumb{background:#FBFAF5;border:1px solid #D9D6CF;padding:4px 6px;margin-bottom:6px;word-break:break-all}\
.rcpe-box{position:fixed;border:1px solid #A6924A;z-index:99990;pointer-events:none;display:none}\
.rcpe-box .hd{position:absolute;width:11px;height:11px;background:#fff;border:1px solid #A6924A;pointer-events:auto}\
.rcpe-box .hd[data-hd=nw]{left:-6px;top:-6px;cursor:nwse-resize}\
.rcpe-box .hd[data-hd=ne]{right:-6px;top:-6px;cursor:nesw-resize}\
.rcpe-box .hd[data-hd=sw]{left:-6px;bottom:-6px;cursor:nesw-resize}\
.rcpe-box .hd[data-hd=se]{right:-6px;bottom:-6px;cursor:nwse-resize}\
.rcpe-box .hd[data-hd=rot]{left:calc(50% - 6px);top:-30px;border-radius:50%;cursor:grab}\
.rcpe-box .stem{position:absolute;left:50%;top:-24px;height:24px;border-left:1px solid #A6924A}\
.rcpe-box .tag{position:absolute;left:0;bottom:calc(100% + 2px);background:#A6924A;color:#fff;font-size:11px;padding:1px 5px;white-space:nowrap}\
.rcpe-hover{position:fixed;border:1px dashed #A6924A;z-index:99980;pointer-events:none;display:none}\
.rcpe-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#1C1C1C;color:#FBFAF5;padding:8px 14px;font-size:13px;z-index:100001;display:none;max-width:90vw}\
body.rcpe .rcpe-editing{outline:1px solid #A6924A;-webkit-user-select:text;user-select:text;cursor:text}';
var st=el('style');st.textContent=css;document.head.appendChild(st);
document.body.classList.add('rcpe');

/* ---------- UI skeleton ---------- */
var bar=el('div',{class:'rcpe-bar','data-rcp-ui':''});
bar.innerHTML='<b class="tag">編輯模式</b>'+
 '<button data-go="home">頭版</button><button data-go="rel">警資檔案</button><button data-go="world">社會版</button>'+
 '<span class="sep"></span><span class="st" id="rcpeMode"></span>'+
 '<span id="rcpeExtra"></span>'+
 '<span class="sep"></span><button data-a="undo">復原</button><button data-a="redo">重做</button>'+
 '<button data-a="theme">深／淺色</button><button data-a="phone">手機視窗</button>'+
 '<span class="sp"></span><span class="st" id="rcpeSave"></span>'+
 '<button data-a="preview">預覽</button><button data-a="export" style="background:#A6924A;color:#fff">匯出網站檔案</button><button data-a="exit">離開</button>';
var panel=el('div',{class:'rcpe-panel','data-rcp-ui':''});
var box=el('div',{class:'rcpe-box','data-rcp-ui':''},'<i class="stem"></i><b class="hd" data-hd="nw"></b><b class="hd" data-hd="ne"></b><b class="hd" data-hd="sw"></b><b class="hd" data-hd="se"></b><b class="hd" data-hd="rot"></b><span class="tag"></span>');
var hov=el('div',{class:'rcpe-hover','data-rcp-ui':''});
var toastEl=el('div',{class:'rcpe-toast','data-rcp-ui':''});
var fImg=el('input',{type:'file',accept:'image/*',style:'display:none','data-rcp-ui':''});
var fSrc=el('input',{type:'file',accept:'.html,text/html',style:'display:none','data-rcp-ui':''});
[bar,panel,box,hov,toastEl,fImg,fSrc].forEach(function(n){document.body.appendChild(n);});

/* ---------- targets ---------- */
function findAdd(id){for(var i=0;i<D.add.length;i++) if(D.add[i].id===id) return D.add[i]; return null;}
function mk(e){
  if(e.classList&&e.classList.contains('rcp-add')){var rec=findAdd(e.getAttribute('data-aid'));return rec?{kind:'add',el:e,rec:rec}:null;}
  return {kind:'el',el:e,key:R.keyOf(e)};
}
function recOf(t){return t.kind==='add'?t.rec:(D.el[t.key]||{});}
function ensure(t){if(t.kind==='add')return t.rec;return D.el[t.key]||(D.el[t.key]={});}
function layout(t){var r=recOf(t),m=mode();return t.kind==='add'?(r[m]||r.d||{}):(r[m]||{});}
function setLayout(t,patch){
  var r=ensure(t),m=mode(),L=r[m];
  if(!L){L=r[m]=(t.kind==='add'&&r.d)?clone(r.d):{};}
  Object.keys(patch).forEach(function(k){if(patch[k]==null)delete L[k];else L[k]=patch[k];});
}
function setStyle(t,patch,themed){
  var r=ensure(t);
  if(themed){var th=theme();r.st=r.st||{};r.st[th]=r.st[th]||{};Object.keys(patch).forEach(function(k){if(patch[k]==null||patch[k]==='')delete r.st[th][k];else r.st[th][k]=patch[k];});}
  else{r.fx=r.fx||{};Object.keys(patch).forEach(function(k){if(patch[k]==null||patch[k]==='')delete r.fx[k];else r.fx[k]=patch[k];});}
}
function refresh(t){if(!t)return;if(t.kind==='add')R.applyAdd(t.el,t.rec,D.add.indexOf(t.rec));else R.applyEl(t.el,recOf(t));}
function pick(n){
  if(!n||!n.closest) return null;
  if(n.closest('[data-rcp-ui]')) return null;
  var ad=n.closest('.rcp-add'); if(ad) return mk(ad);
  var root=n.closest('.page.active,header.masthead,nav'); if(!root) return null;
  if(n===root&&root.classList.contains('page')) return null;
  if(n.classList&&n.classList.contains('rcp-layer')) return null;
  return mk(n);
}
function label(t){
  var e=t.el, s=e.tagName.toLowerCase();
  if(e.id) s+='#'+e.id; else if(e.className&&typeof e.className==='string') s+='.'+e.className.trim().split(/\s+/).slice(0,2).join('.');
  var tx=(e.textContent||'').trim().replace(/\s+/g,' ');
  if(tx) s+='  「'+tx.slice(0,10)+(tx.length>10?'…':'')+'」';
  return s;
}

/* ---------- geometry ---------- */
function geom(e){
  var r=e.getBoundingClientRect(), cs=getComputedStyle(e), th=0;
  try{var m=new DOMMatrix(cs.transform==='none'?undefined:cs.transform);th=Math.atan2(m.b,m.a);}catch(x){}
  if(cs.rotate&&cs.rotate!=='none'){var mm=cs.rotate.match(/(-?[\d.]+)(deg|rad|turn)?/);if(mm){var v=parseFloat(mm[1]),un=mm[2]||'deg';th+=un==='rad'?v:un==='turn'?v*2*Math.PI:v*Math.PI/180;}}
  var w=e.offsetWidth||r.width,h=e.offsetHeight||r.height;
  return {cx:r.left+r.width/2,cy:r.top+r.height/2,w:w,h:h,th:th};
}
function drawBox(){
  var t=E.sel;
  if(!t||E.preview||!document.contains(t.el)||getComputedStyle(t.el).display==='none'){box.style.display='none';return;}
  var g=geom(t.el);
  box.style.display='block';
  box.style.left=(g.cx-g.w/2)+'px';box.style.top=(g.cy-g.h/2)+'px';box.style.width=g.w+'px';box.style.height=g.h+'px';
  box.style.transform='rotate('+g.th+'rad)';
  box.querySelector('.tag').textContent=Math.round(g.w)+' × '+Math.round(g.h);
}
(function loop(){drawBox();requestAnimationFrame(loop);})();

/* ---------- selection ---------- */
function select(t){E.sel=t;if(!t)E.down=[];buildPanel();drawBox();}
function selectParent(){
  var t=E.sel; if(!t||t.kind==='add') return;
  var p=t.el.parentElement; if(!p) return;
  var ok=p.closest('.page.active,header.masthead,nav'); if(!ok||p===document.body) return;
  if(p.classList.contains('page')) return;
  E.down.push(t.el); select(mk(p));
}
function selectChild(){
  var t=E.sel; if(!t||t.kind==='add') return;
  var c=E.down.pop();
  if(!c||!t.el.contains(c)) c=t.el.firstElementChild;
  if(c) select(mk(c));
}

/* ---------- history / draft ---------- */
function snap(){return JSON.stringify({el:D.el,add:D.add,vars:D.vars,fonts:D.fonts});}
function setData(o){
  D.el=o.el||{};D.add=o.add||[];D.vars=o.vars||{};D.fonts=o.fonts||{};
}
var saveT=0;
function commit(){
  var s=snap(); if(E.hist[E.hi]===s) return;
  E.hist=E.hist.slice(0,E.hi+1);E.hist.push(s);if(E.hist.length>80)E.hist.shift();E.hi=E.hist.length-1;
  clearTimeout(saveT);saveT=setTimeout(saveDraft,600);
}
function restore(s){setData(JSON.parse(s));R.applyAll();if(E.sel&&E.sel.kind==='add'&&!findAdd(E.sel.rec.id))E.sel=null;if(E.sel&&E.sel.kind==='el'){E.sel=mk(E.sel.el);}buildPanel();clearTimeout(saveT);saveT=setTimeout(saveDraft,600);}
function undo(){if(E.hi>0){E.hi--;restore(E.hist[E.hi]);}}
function redo(){if(E.hi<E.hist.length-1){E.hi++;restore(E.hist[E.hi]);}}
function idb(fn){return new Promise(function(res,rej){var q=indexedDB.open(IDB_NAME,1);q.onupgradeneeded=function(){q.result.createObjectStore('kv');};q.onsuccess=function(){var db=q.result;fn(db.transaction('kv','readwrite').objectStore('kv'),res,rej);};q.onerror=function(){rej(q.error);};});}
function saveDraft(){
  var used={};D.add.forEach(function(a){if(a.src)used[a.src]=1;});Object.keys(D.el).forEach(function(k){if(D.el[k].src)used[D.el[k].src]=1;});
  var imgs={};Object.keys(R.imgs).forEach(function(id){if(used['rcpimg:'+id])imgs[id]=R.imgs[id];});
  idb(function(s,res,rej){var q=s.put({data:JSON.parse(snap()),imgs:imgs,ts:Date.now()},IDB_KEY);q.onsuccess=res;q.onerror=function(){rej(q.error);};}).then(function(){
    var t=new Date();$('#rcpeSave').textContent='草稿已存 '+('0'+t.getHours()).slice(-2)+':'+('0'+t.getMinutes()).slice(-2);
  }).catch(function(){$('#rcpeSave').textContent='草稿儲存失敗（請直接匯出）';});
}
function loadDraft(){
  return idb(function(s,res,rej){var q=s.get(IDB_KEY);q.onsuccess=function(){res(q.result);};q.onerror=function(){rej(q.error);};}).catch(function(){return null;});
}
function applyDraft(d){
  if(!d) return false;
  Object.keys(d.imgs||{}).forEach(function(k){R.imgs[k]=d.imgs[k];});
  setData(clone(d.data));return true;
}
window.addEventListener('focus',function(){
  loadDraft().then(function(d){if(d&&JSON.stringify(d.data)!==snap()&&!E.drag&&!E.editEl){applyDraft(d);R.applyAll();E.hist=[];E.hi=-1;commit();buildPanel();}});
});

/* ---------- panel ---------- */
function unitPx(v){return r1(v*unit());}
function px2u(v){return v/unit();}
function buildPanel(){
  var t=E.sel,h='';
  $('#rcpeMode').textContent=(mode()==='m'?'手機版':'電腦版')+(theme()==='n'?' · 深色':' · 淺色');
  var ex=$('#rcpeExtra'),pg=curPage()&&curPage().id,ex_h='';
  if(pg==='rel') ex_h='<span class="sep"></span><button data-a="char-naoko">奈緒子</button><button data-a="char-lin">北方琳</button>';
  if(pg==='home') ex_h='<span class="sep"></span><button data-a="flip">翻面</button><button data-a="tl">時間軸展開／收合</button>';
  ex.innerHTML=ex_h;
  bar.querySelectorAll('[data-go]').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-go')===pg);});
  if(!t){
    h+='<h4>全站設定</h4><div class="mut">點選畫面上任何東西來編輯。雙擊文字可直接輸入。</div>';
    h+='<h5>新增物件（加在目前這一頁）</h5><div class="row"><button data-a="add-text">＋ 文字</button><button data-a="add-img">＋ 圖片</button><button data-a="add-rect">＋ 色塊</button><button data-a="add-line">＋ 細線</button></div>';
    var cur=theme()==='n'?'深色':'淺色';
    h+='<h5>配色（目前：'+cur+'模式）</h5><div class="g">';
    [['--paper','紙色(背景)'],['--paper2','輔助底色'],['--stone','石色'],['--ink','文字/線'],['--ink-soft','次要文字'],['--indigo','強調色']].forEach(function(p){
      var v=(D.vars[theme()]||{})[p[0]]||rgb2hex(getComputedStyle(document.documentElement).getPropertyValue(p[0]).trim()||'#000')||getComputedStyle(document.documentElement).getPropertyValue(p[0]).trim();
      if(v.charAt(0)!=='#') v=getComputedStyle(document.documentElement).getPropertyValue(p[0]).trim();
      h+='<label>'+p[1]+'<input type="color" data-var="'+p[0]+'" value="'+(/^#[0-9a-f]{6}$/i.test(v)?v:'#000000')+'"></label>';
    });
    h+='</div><div class="row"><button data-a="var-reset">還原配色</button></div>';
    var fonts=['','Cinzel','Cormorant Garamond','Noto Serif TC','Georgia','Times New Roman','Arial','Courier New'];
    function fopt(sel){return fonts.map(function(f){return '<option value="'+f+'"'+(f===(sel||'')?' selected':'')+'>'+(f||'（預設）')+'</option>';}).join('');}
    h+='<h5>字體</h5><div class="g"><label>報頭標題<select data-font="title">'+fopt(D.fonts.title)+'</select></label><label>全站內文<select data-font="body">'+fopt(D.fonts.body)+'</select></label></div>';
    var hid=Object.keys(D.el).filter(function(k){return D.el[k].hide;});
    if(hid.length){h+='<h5>已隱藏的元素</h5><div class="row">';hid.forEach(function(k,i){var n=R.q(k);var tx=n?(n.textContent||'').trim().slice(0,8):k.slice(-12);h+='<button data-restore="'+esc(k)+'">還原：'+esc(tx||k.slice(-10))+'</button>';});h+='</div>';}
    h+='<h5>草稿</h5><div class="mut">編輯內容會自動存在這個瀏覽器。完成後按上方「匯出網站檔案」，把下載的檔案上傳到 GitHub 才會對所有人生效。</div><div class="row"><button data-a="discard">放棄草稿並還原成已發布版本</button></div>';
    panel.innerHTML=h;return;
  }
  var L=layout(t),rec=recOf(t),g=geom(t.el),cs=getComputedStyle(t.el),isImg=t.el.tagName==='IMG';
  var S=(rec.st&&rec.st[theme()])||{},F=rec.fx||{};
  h+='<h4>'+(t.kind==='add'?'新增的物件':'元素')+'</h4><div class="crumb">'+esc(label(t))+'</div>';
  if(t.kind==='el') h+='<div class="row" style="margin:0 0 6px"><button data-a="up">↑ 選上層</button><button data-a="down">↓ 選下層</button></div>';
  var curX=(L.x||0),curY=(L.y||0);
  h+='<h5>位置與大小（'+(mode()==='m'?'手機版':'電腦版')+'）</h5><div class="g">'+
    '<label>X 偏移<input type="number" step="1" data-f="x" value="'+unitPx(curX)+'"></label>'+
    '<label>Y 偏移<input type="number" step="1" data-f="y" value="'+unitPx(curY)+'"></label>'+
    '<label>寬<input type="number" step="1" data-f="w" value="'+(L.w!=null?unitPx(L.w):Math.round(g.w))+'"></label>'+
    '<label>高<input type="number" step="1" data-f="h" value="'+(L.h!=null?unitPx(L.h):Math.round(g.h))+'"></label>'+
    '<label>旋轉 °<input type="number" step="1" data-f="r" value="'+(L.r||0)+'"></label>'+
    '<label class="r" style="align-self:end"><input type="checkbox" id="rcpeLock" '+((isImg||(t.rec&&t.rec.type==='img'))?'checked':'')+'>鎖定比例</label></div>'+
    '<div class="row"><button data-a="auto-size">寬高改回自動</button></div>';
  var hasText=(t.el.textContent||'').trim().length>0||(t.rec&&t.rec.type==='text');
  if(hasText){
    var col=S.color||rgb2hex(cs.color)||'#000000';
    var fsPx=L.fs!=null?unitPx(L.fs):Math.round(parseFloat(cs.fontSize));
    h+='<h5>文字</h5><div class="g"><label>字級 px<input type="number" step="1" data-f="fs" value="'+fsPx+'"></label><label>顏色（'+(theme()==='n'?'深':'淺')+'）<input type="color" data-s="color" value="'+(/^#[0-9a-f]{6}$/i.test(col)?col:'#000000')+'"></label>'+
      '<label>字距 em<input type="number" step="0.01" data-fx="ls" value="'+(F.ls!=null?F.ls:'')+'" placeholder="自動"></label><label>行高<input type="number" step="0.1" data-fx="lh" value="'+(F.lh!=null?F.lh:'')+'" placeholder="自動"></label></div>'+
      '<div class="row"><button data-a="bold" class="'+(F.fw?'on':'')+'">粗體</button><button data-a="ta-left">靠左</button><button data-a="ta-center">置中</button><button data-a="ta-right">靠右</button></div>';
  }
  var bgc=S.bg||'';
  h+='<h5>外觀</h5><div class="g"><label>底色（'+(theme()==='n'?'深':'淺')+'）<input type="color" data-s="bg" value="'+(bgc||'#ffffff')+'"></label><label>透明度 %<input type="number" step="5" min="0" max="100" data-fx="op" value="'+(F.op!=null?Math.round(F.op*100):100)+'"></label></div>'+
    '<div class="row"><button data-a="bg-clear">清除底色</button></div>';
  if(isImg||(t.rec&&t.rec.type==='img')) h+='<h5>圖片</h5><div class="row"><button data-a="replace-img">更換圖片</button></div>';
  h+='<h5>其他</h5><div class="row">';
  if(t.kind==='add') h+='<button data-a="dup">複製</button><button data-a="front">置頂</button><button data-a="back">置底</button><button data-a="front-1">上移</button><button data-a="back-1">下移</button><button data-a="del">刪除</button>';
  else h+='<button data-a="hide">隱藏</button><button data-a="reset">重設此元素</button>';
  h+='</div>';
  panel.innerHTML=h;
}
panel.addEventListener('input',function(e){
  var t=E.sel,n=e.target;
  if(n.dataset.var){D.vars[theme()]=D.vars[theme()]||{};var k=n.dataset.var,v=n.value;D.vars[theme()][k]=v;
    if(k==='--indigo'){D.vars[theme()]['--rust']=v;D.vars[theme()]['--phone-gold']=v;}
    R.applyAll();return;}
  if(n.dataset.font!=null){var f=n.value;if(f)D.fonts[n.dataset.font]=f.indexOf(' ')>0?'"'+f+'"':f;else delete D.fonts[n.dataset.font];R.applyAll();commit();return;}
  if(!t) return;
  var f2=n.dataset.f,u=unit();
  if(f2){
    var v2=parseFloat(n.value);if(isNaN(v2))return;
    var L=layout(t),p={};
    if(f2==='x'||f2==='y') p[f2]=px2u(v2);
    else if(f2==='r') p.r=v2;
    else if(f2==='fs') p.fs=px2u(v2);
    else if(f2==='w'||f2==='h'){
      var lock=$('#rcpeLock')&&$('#rcpeLock').checked, g=geom(t.el);
      var w0=L.w!=null?L.w*u:g.w, h0=L.h!=null?L.h*u:g.h;
      if(f2==='w'){p.w=px2u(v2);if(lock&&h0){p.h=px2u(v2*h0/w0);}}
      else{p.h=px2u(v2);if(lock&&w0){p.w=px2u(v2*w0/h0);}}
    }
    setLayout(t,p);refresh(t);return;
  }
  if(n.dataset.s){var o={};o[n.dataset.s]=n.value;setStyle(t,o,true);refresh(t);return;}
  if(n.dataset.fx){
    var o2={},val=n.value===''?'':parseFloat(n.value);
    if(n.dataset.fx==='op'){val=val===''?'':Math.max(0,Math.min(100,val))/100;}
    o2[n.dataset.fx]=val;setStyle(t,o2,false);refresh(t);return;
  }
});
panel.addEventListener('change',function(){commit();if(E.sel)buildPanelKeepFocus();});
function buildPanelKeepFocus(){/* 不重建，避免輸入時失焦 */}
panel.addEventListener('click',function(e){
  var b=e.target.closest('button'); if(!b) return;
  if(b.dataset.restore){var r=D.el[b.dataset.restore];if(r){delete r.hide;R.applyAll();commit();buildPanel();}return;}
  var a=b.dataset.a; if(!a) return; action(a);
});
bar.addEventListener('click',function(e){
  var b=e.target.closest('button'); if(!b) return;
  if(b.dataset.go){window.go&&window.go(b.dataset.go);select(null);setTimeout(buildPanel,50);return;}
  if(b.dataset.a) action(b.dataset.a);
});

/* ---------- actions ---------- */
function newId(){return 'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);}
function addObj(type,extra){
  var pg=curPage(); if(!pg){toast('找不到目前頁面');return;}
  var rec={id:newId(),page:pg.id,type:type,d:{x:-8,y:Math.round((window.scrollY+160)/unit()),w:20},st:{l:{},n:{}},fx:{}};
  if(type==='text'){rec.html='雙擊編輯文字';rec.d.w=22;rec.st.l.color='#1C1C1C';rec.st.n.color='#E7E2D3';}
  if(type==='rect'){rec.d.w=18;rec.d.h=6;rec.st.l.bg='#A6924A';rec.st.n.bg='#E3B34C';}
  if(type==='line'){rec.type='rect';rec.d.w=30;rec.d.h=0.12;rec.st.l.bg='#1C1C1C';rec.st.n.bg='#E7E2D3';}
  Object.assign(rec,extra||{});
  D.add.push(rec);R.renderAdded();
  var n=$('.rcp-add[data-aid="'+rec.id+'"]');select(mk(n));commit();
}
function readImage(file,cb){
  var fr=new FileReader();
  fr.onload=function(){var im=new Image();im.onload=function(){
    var sc=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight));
    var c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*sc);c.height=Math.round(im.naturalHeight*sc);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    var id='i'+Date.now().toString(36)+(E.imgN++);
    R.imgs[id]=c.toDataURL('image/webp',0.88);cb(id,im.naturalWidth/im.naturalHeight);
  };im.src=fr.result;};
  fr.readAsDataURL(file);
}
var imgMode=null;
fImg.addEventListener('change',function(){
  var f=fImg.files[0];fImg.value='';if(!f)return;
  readImage(f,function(id,ar){
    if(imgMode==='add'){var w=24;addObj('img',{src:'rcpimg:'+id,ar:ar,d:{x:-12,y:Math.round((window.scrollY+160)/unit()),w:w,h:r2(w/ar)}});}
    else if(E.sel){
      var t=E.sel;ensure(t).src='rcpimg:'+id;
      if(t.kind==='add'){t.rec.ar=ar;}
      refresh(t);commit();buildPanel();
    }
  });
});
function ta(v){setStyle(E.sel,{ta:v},false);refresh(E.sel);commit();}
function action(a){
  var t=E.sel;
  if(a==='undo')return undo(); if(a==='redo')return redo();
  if(a==='exit'){if(confirm('離開編輯模式？草稿會保留，下次加上 #edit 再進來就能繼續。')){location.hash='';location.reload();}return;}
  if(a==='preview'){E.preview=!E.preview;bar.querySelector('[data-a=preview]').classList.toggle('on',E.preview);panel.classList.toggle('hide',E.preview);document.body.classList.toggle('rcpe-preview',E.preview);hov.style.display='none';return;}
  if(a==='theme'){window.toggleEyeMode&&window.toggleEyeMode();setTimeout(buildPanel,60);return;}
  if(a==='phone'){window.open(location.href.split('#')[0]+'#edit','rcpPhone','width=420,height=860');return;}
  if(a==='export')return doExport();
  if(a==='discard'){if(confirm('確定放棄草稿？這個瀏覽器裡尚未匯出的編輯會消失。')){idb(function(s,res){s.delete(IDB_KEY).onsuccess=res;}).then(function(){location.reload();});}return;}
  if(a==='flip'){document.querySelectorAll('.flipcard').forEach(function(c){c.classList.toggle('flipped');});return;}
  if(a==='tl'){window.toggleTimeline&&window.toggleTimeline();return;}
  if(a==='char-naoko'){window.setChar&&window.setChar('naoko');return;}
  if(a==='char-lin'){window.setChar&&window.setChar('lin');return;}
  if(a==='add-text')return addObj('text'); if(a==='add-rect')return addObj('rect'); if(a==='add-line')return addObj('line');
  if(a==='add-img'){imgMode='add';fImg.click();return;}
  if(a==='var-reset'){delete D.vars[theme()];R.applyAll();commit();buildPanel();return;}
  if(!t) return;
  if(a==='up')return selectParent(); if(a==='down')return selectChild();
  if(a==='replace-img'){imgMode='rep';fImg.click();return;}
  if(a==='auto-size'){setLayout(t,{w:null,h:null});refresh(t);R.applyAll();commit();buildPanel();return;}
  if(a==='bold'){var F=recOf(t).fx||{};setStyle(t,{fw:F.fw?'':1},false);refresh(t);commit();buildPanel();return;}
  if(a==='ta-left')return ta('left'); if(a==='ta-center')return ta('center'); if(a==='ta-right')return ta('right');
  if(a==='bg-clear'){setStyle(t,{bg:''},true);refresh(t);R.applyAll();commit();buildPanel();return;}
  if(a==='hide'){ensure(t).hide=true;refresh(t);select(null);commit();return;}
  if(a==='reset'){delete D.el[t.key];R.applyAll();E.sel=mk(t.el);commit();buildPanel();return;}
  if(t.kind==='add'){
    var i=D.add.indexOf(t.rec);
    if(a==='del'){D.add.splice(i,1);R.renderAdded();select(null);commit();return;}
    if(a==='dup'){var c=clone(t.rec);c.id=newId();['d','m'].forEach(function(k){if(c[k]){c[k].x=(c[k].x||0)+2;c[k].y=(c[k].y||0)+2;}});D.add.push(c);R.renderAdded();select(mk($('.rcp-add[data-aid="'+c.id+'"]')));commit();return;}
    var rec=D.add.splice(i,1)[0],n=i;
    if(a==='front')n=D.add.length;else if(a==='back')n=0;else if(a==='front-1')n=Math.min(i+1,D.add.length);else if(a==='back-1')n=Math.max(i-1,0);
    D.add.splice(n,0,rec);R.renderAdded();commit();
  }
}

/* ---------- block site interactions while editing ---------- */
['click','auxclick','submit','contextmenu'].forEach(function(ev){
  window.addEventListener(ev,function(e){
    if(E.preview) return;
    if(e.target.closest&&e.target.closest('[data-rcp-ui]')) return;
    if(E.editEl&&E.editEl.contains(e.target)) return;
    e.preventDefault();e.stopPropagation();
  },true);
});

/* ---------- pointer: select / move / resize / rotate ---------- */
document.addEventListener('pointerdown',function(e){
  if(E.preview||e.button>0) return;
  var ui=e.target.closest&&e.target.closest('[data-rcp-ui]');
  if(ui){var hd=e.target.closest&&e.target.closest('[data-hd]');if(hd&&E.sel)startDrag(e,hd.dataset.hd);return;}
  if(E.editEl){ if(E.editEl.contains(e.target)) return; E.editEl.blur(); }
  var t=pick(e.target);
  if(!t){select(null);return;}
  if(!(E.sel&&E.sel.el.contains(t.el))) select(t);
  startDrag(e,'move');
  e.preventDefault();
},true);
function startDrag(e,m){
  var t=E.sel; if(!t) return;
  var g=geom(t.el), L=clone(layout(t));
  E.drag={mode:m,sx:e.clientX,sy:e.clientY,g:g,L:L,moved:false,t:t,u:unit()};
  e.preventDefault();
}
window.addEventListener('pointermove',function(e){
  var d=E.drag;
  if(!d){
    if(E.preview||E.sel&&E.sel.el.isContentEditable) return;
    var t=pick(document.elementFromPoint(e.clientX,e.clientY));
    if(t&&!(E.sel&&E.sel.el===t.el)){var r=t.el.getBoundingClientRect();hov.style.display='block';hov.style.left=r.left+'px';hov.style.top=r.top+'px';hov.style.width=r.width+'px';hov.style.height=r.height+'px';}
    else hov.style.display='none';
    return;
  }
  var dx=e.clientX-d.sx,dy=e.clientY-d.sy;
  if(!d.moved&&Math.abs(dx)+Math.abs(dy)<3) return;
  d.moved=true;hov.style.display='none';
  var t2=d.t,u=d.u,g0=d.g,L0=d.L;
  if(d.mode==='move'){
    var nx=(L0.x||0)+dx/u,ny=(L0.y||0)+dy/u;
    if(e.shiftKey){if(Math.abs(dx)>Math.abs(dy))ny=L0.y||0;else nx=L0.x||0;}
    setLayout(t2,{x:r2(nx),y:r2(ny)});refresh(t2);
  }else if(d.mode==='rot'){
    var a=Math.atan2(e.clientY-g0.cy,e.clientX-g0.cx)*180/Math.PI+90;
    var base=g0.th*180/Math.PI-(L0.r||0);
    var rot=a-base; if(e.shiftKey) rot=Math.round(rot/15)*15;
    rot=((rot+180)%360+360)%360-180;
    setLayout(t2,{r:r2(rot)});refresh(t2);
  }else{
    var sxn=d.mode.indexOf('e')>=0?1:-1,syn=d.mode.indexOf('s')>=0?1:-1;
    var co=Math.cos(g0.th),si=Math.sin(g0.th);
    var al={x:-sxn*g0.w/2,y:-syn*g0.h/2};
    var A={x:g0.cx+al.x*co-al.y*si,y:g0.cy+al.x*si+al.y*co};
    var dd={x:e.clientX-A.x,y:e.clientY-A.y};
    var lx=dd.x*co+dd.y*si,ly=-dd.x*si+dd.y*co;
    var w1=Math.max(12,sxn*lx),h1=Math.max(12,syn*ly);
    var lockImg=(t2.el.tagName==='IMG'||(t2.rec&&t2.rec.type==='img'))!==e.shiftKey;
    if(lockImg){var ratio=g0.w/g0.h;w1=Math.max(w1,h1*ratio);h1=w1/ratio;}
    setLayout(t2,{w:r2(w1/u),h:r2(h1/u)});refresh(t2);
    var g1=geom(t2.el);
    var off={x:sxn*w1/2,y:syn*h1/2};
    var C1={x:A.x+off.x*co-off.y*si,y:A.y+off.x*si+off.y*co};
    var L1=layout(t2);
    setLayout(t2,{x:r2((L1.x||0)+(C1.x-g1.cx)/u),y:r2((L1.y||0)+(C1.y-g1.cy)/u)});refresh(t2);
  }
  buildPanelLive();
});
function buildPanelLive(){
  if(!E.sel||!E.drag) return;
  var L=layout(E.sel),u=unit(),g=geom(E.sel.el);
  var m={x:L.x!=null?unitPx(L.x):0,y:L.y!=null?unitPx(L.y):0,w:L.w!=null?unitPx(L.w):Math.round(g.w),h:L.h!=null?unitPx(L.h):Math.round(g.h),r:L.r||0};
  Object.keys(m).forEach(function(k){var i=panel.querySelector('[data-f="'+k+'"]');if(i)i.value=m[k];});
}
window.addEventListener('pointerup',function(){
  var d=E.drag;if(!d) return;E.drag=null;
  if(d.moved){commit();buildPanel();}
});

/* ---------- inline text editing ---------- */
function canEditText(n){
  if(!(n.textContent||'').trim()&&!(n.classList&&n.classList.contains('rcp-add'))) return false;
  var ok=true;
  Array.prototype.forEach.call(n.children,function(c){if(!/^(BR|B|I|U|STRONG|EM)$/.test(c.tagName)||c.attributes.length)ok=false;});
  return ok;
}
function sanitize(node){
  var out='';
  Array.prototype.forEach.call(node.childNodes,function(c){
    if(c.nodeType===3){out+=esc(c.nodeValue);}
    else if(c.nodeType===1){
      var tg=c.tagName;
      if(tg==='BR') out+='<br>';
      else if(/^(B|STRONG)$/.test(tg)) out+='<b>'+sanitize(c)+'</b>';
      else if(/^(I|EM)$/.test(tg)) out+='<i>'+sanitize(c)+'</i>';
      else if(tg==='U') out+='<u>'+sanitize(c)+'</u>';
      else if(/^(DIV|P)$/.test(tg)) out+=(out&&!/<br>$/.test(out)?'<br>':'')+sanitize(c);
      else out+=sanitize(c);
    }
  });
  return out;
}
document.addEventListener('dblclick',function(e){
  if(E.preview) return;
  var n=e.target;
  if(n.closest&&n.closest('[data-rcp-ui]')) return;
  var t=pick(n); if(!t) return;
  if(!canEditText(t.el)){
    var inner=null;
    toast('這個區塊含有其他元素，請雙擊裡面的文字，或用「↓ 選下層」');
    select(t);return;
  }
  select(t);
  var tg=t.el;if(t.kind==='el'&&tg.__oh==null) tg.__oh=tg.innerHTML;E.editEl=tg;tg.contentEditable='true';tg.classList.add('rcpe-editing');tg.focus();
  var rg=document.createRange();rg.selectNodeContents(tg);var sl=getSelection();sl.removeAllRanges();sl.addRange(rg);
  tg.addEventListener('blur',function fin(){
    tg.removeEventListener('blur',fin);
    tg.contentEditable='false';tg.removeAttribute('contenteditable');tg.classList.remove('rcpe-editing');
    var html=sanitize(tg).replace(/(<br>)+$/,'');E.editEl=null;
    var r=ensure(t);
    if(t.kind==='add'){r.html=html;}
    else{ r.html=html; }
    tg.__rh=null;refresh(t);commit();buildPanel();
  });
},true);

/* ---------- keyboard ---------- */
document.addEventListener('keydown',function(e){
  var tg=e.target,typing=tg.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName);
  var mod=e.ctrlKey||e.metaKey;
  if(mod&&e.key.toLowerCase()==='s'){e.preventDefault();saveDraft();toast('草稿已存');return;}
  if(E.editEl&&e.key==='Escape'){E.editEl.blur();return;}
  if(typing) return;
  if(mod&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return;}
  if(mod&&e.key.toLowerCase()==='y'){e.preventDefault();redo();return;}
  if(e.key==='Escape'){select(null);return;}
  var t=E.sel; if(!t) return;
  if(mod&&e.key.toLowerCase()==='d'&&t.kind==='add'){e.preventDefault();action('dup');return;}
  if(e.altKey&&e.key==='ArrowUp'){e.preventDefault();selectParent();return;}
  if(e.altKey&&e.key==='ArrowDown'){e.preventDefault();selectChild();return;}
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();action(t.kind==='add'?'del':'hide');return;}
  var s=(e.shiftKey?10:1)/unit(),dx=0,dy=0;
  if(e.key==='ArrowLeft')dx=-s;else if(e.key==='ArrowRight')dx=s;else if(e.key==='ArrowUp')dy=-s;else if(e.key==='ArrowDown')dy=s;else return;
  e.preventDefault();var L=layout(t);setLayout(t,{x:r2((L.x||0)+dx),y:r2((L.y||0)+dy)});refresh(t);commit();buildPanelLive2();
});
function buildPanelLive2(){var L=layout(E.sel);['x','y'].forEach(function(k){var i=panel.querySelector('[data-f="'+k+'"]');if(i)i.value=unitPx(L[k]||0);});}
window.addEventListener('resize',function(){buildPanel();});

/* ---------- export ---------- */
function download(name,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},4000);}
function getSource(){
  return fetch(location.href.split('#')[0],{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(tx){if(tx.indexOf('id="rcp-ov"')<0)throw 0;return tx;}).catch(function(){
    return new Promise(function(res){
      toast('請選擇你目前的 index.html 檔案',6000);
      fSrc.onchange=function(){var f=fSrc.files[0];fSrc.value='';if(!f){res(null);return;}var fr=new FileReader();fr.onload=function(){res(fr.result);};fr.readAsText(f);};
      fSrc.click();
    });
  });
}
function loadZip(){
  return new Promise(function(res){
    if(window.JSZip) return res(window.JSZip);
    var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    s.onload=function(){res(window.JSZip||null);};s.onerror=function(){res(null);};document.head.appendChild(s);
    setTimeout(function(){res(window.JSZip||null);},8000);
  });
}
function doExport(){
  toast('整理匯出檔案中…',5000);
  getSource().then(function(src){
    if(src==null) return;
    var re=/(<script id="rcp-ov" type="application\/json">)[\s\S]*?(<\/script>)/;
    if(!re.test(src)){alert('找不到編輯資料區，請確認選到的是新版 index.html');return;}
    var out=clone({el:D.el,add:D.add,vars:D.vars,fonts:D.fonts}),files=[],map={};
    function conv(v){
      if(v&&String(v).indexOf('rcpimg:')===0){var id=v.slice(7);
        if(!map[id]){var du=R.imgs[id]||'',ext=/^data:image\/png/.test(du)?'png':/^data:image\/jpeg/.test(du)?'jpg':'webp';map[id]='rcp_'+id+'.'+ext;files.push({name:map[id],data:du});}
        return map[id];}
      return v;
    }
    Object.keys(out.el).forEach(function(k){var r=out.el[k];if(r.src)r.src=conv(r.src);var empty=true;for(var x in r){empty=false;}if(empty)delete out.el[k];});
    out.add.forEach(function(a){if(a.src)a.src=conv(a.src);});
    var json=JSON.stringify(out).replace(/<\//g,'<\\/');
    var html=src.replace(re,function(m,a,b){return a+json+b;});
    var htmlBlob=new Blob([html],{type:'text/html'});
    return Promise.all(files.map(function(f){return fetch(f.data).then(function(r){return r.blob();}).then(function(b){return {name:f.name,blob:b};});})).then(function(blobs){
      if(!blobs.length){download('index.html',htmlBlob);toast('已下載 index.html，上傳到 GitHub 覆蓋舊的就會生效',6000);return;}
      return loadZip().then(function(JSZip){
        if(!JSZip){download('index.html',htmlBlob);blobs.forEach(function(b,i){setTimeout(function(){download(b.name,b.blob);},300*(i+1));});toast('已分別下載 index.html 與 '+blobs.length+' 張新圖片，請全部上傳到 GitHub',8000);return;}
        var z=new JSZip();z.file('index.html',htmlBlob);blobs.forEach(function(b){z.file(b.name,b.blob);});
        return z.generateAsync({type:'blob'}).then(function(zb){download('site-update.zip',zb);toast('已下載 site-update.zip：解壓縮後把裡面全部檔案上傳到 GitHub',8000);});
      });
    });
  }).catch(function(err){alert('匯出失敗：'+err);});
}
window.RCPE={export:doExport,state:E,select:select,commit:commit};

/* ---------- boot ---------- */
loadDraft().then(function(d){
  if(d&&applyDraft(d)){R.applyAll();toast('已載入上次的草稿');}
  E.hist=[];E.hi=-1;commit();buildPanel();
  setTimeout(function(){R.applyAll();},300);
});
})();
