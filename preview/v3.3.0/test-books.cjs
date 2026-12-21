const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const node=()=>({value:'',children:[],setAttribute(){},style:{setProperty(){}},replaceChildren(){this.children=[]},append(x){this.children.push(x)},add(x){this.append(x)}});
const root=node(),ctx={document:{documentElement:{},getElementById:()=>root,createElement:tagName=>({...node(),tagName})},location:{search:'?lang=kor',hash:''},window:{scrollTo(){}},URLSearchParams,Option:function(){},localStorage:{setItem(){},getItem(){}}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname+'/web/study/books.js','utf8'),ctx);
const [input,result]=root.children;
assert.deepEqual(result.children.filter(x=>x.tagName==='section').map(x=>x.children.length),[13,2,1]);
input.value='Skousen';input.oninput();assert.equal(result.children[1].children.length,3);
const panel=node();ctx.display(panel,'test',[['한글','English'],['둘','Two']]);
assert.equal(panel.children[1].children[0].children[0].textContent,'한글');
console.log('PASS library categories, author search, bilingual rendering');


ctx.location.hash='#apocrypha';
ctx.render();
const covers=root.children.at(-1).children[0].children;
assert.deepEqual(covers.map(b=>b.children[0].textContent),['야살의 책','에녹서']);
covers[1].onclick();
assert.equal(ctx.location.hash,'enoch');
console.log('PASS apocrypha route and Enoch link');
