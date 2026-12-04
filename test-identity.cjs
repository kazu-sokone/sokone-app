const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const h=fs.readFileSync(__dirname+'/index.html','utf8'),part=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a)));
const c={crypto,unitLabel:x=>x,rawSpecification:x=>`${x.contentAmount}${x.contentUnit}x${x.purchaseCount}`,D:[]};vm.createContext(c);
vm.runInContext(part('function base(x)','// A derived master'),c);
vm.runInContext(part('function legacyVariantKey','function comparePriceRecords'),c);
vm.runInContext(part('function imageProductId','function refreshImageVariant'),c);
vm.runInContext(part('const sharedVariantFields','async function saveEditedProduct'),c);
const a={id:'a',variantId:'v-fixed',productId:'p-fixed',p:'パスタソース',displayName:'パスタソース',formalName:'',source:'ベイシア',price:106,amount:250,unit:'g',contentAmount:250,contentUnit:'g',purchaseCount:1,date:'2026-01-01',note:'a'},b={...a,id:'b',source:'D2',price:110,date:'2025-01-01',note:'b'},other={...a,id:'c',variantId:'v-other',contentAmount:265};
const original=JSON.stringify([a,b,other]),edit={...a,p:'パスタソース（ミートソース）',displayName:'パスタソース（ミートソース）'};
const out=c.editedVariantRecords(a,edit,[a,b,other]);assert.equal(out.length,2);assert.equal(JSON.stringify([a,b,other]),original);
for(const [i,x] of out.entries()){const old=[a,b][i];assert.equal(x.id,old.id);assert.equal(x.variantId,old.variantId);assert.equal(c.imageProductId(x),c.imageProductId(old));for(const key of ['price','date','source','amount','unit','note'])assert.equal(x[key],old[key]);assert.equal(x.p,edit.p)}
for(const field of ['formalName','manufacturerName','brandName','searchWords','majorCategory','variantSpecification','contentAmount']){const changed={...a,[field]:field==='contentAmount'?300:'changed'};const rows=c.editedVariantRecords(a,changed,[a,b]);assert(rows.every(x=>x.variantId===a.variantId));assert(rows.every(x=>c.imageProductId(x)===c.imageProductId(a)))}
const added=c.editedVariantRecords(a,{...edit,id:'new-price'},[a,b]);assert.equal(added.length,3);assert.equal(added[2].variantId,a.variantId);
c.D=[a];assert.equal(c.assignNewIdentity({...a,variantId:undefined}).variantId,a.variantId);assert.notEqual(c.assignNewIdentity({...other,variantId:undefined}).variantId,a.variantId);
assert(h.includes('$("closeEditBottom").onclick=closeEditor'));assert(h.includes('editorFormState()!==editorInitialForm'));assert(h.includes('変更内容が保存されていません。閉じますか？'));
console.log('PASS rename all history in-place; ID/image immutable; price/store/date/note retained; other variants isolated; metadata/spec edits preserve identity; explicit history append; close guards');
