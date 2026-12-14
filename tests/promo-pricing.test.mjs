import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCart,priceLine,normalizeCode} from '../lib/promo-pricing.mjs';
const product={id:1,name:'Panel',price_cents:1499,compare_cents:2500};
const regular={...product,price_cents:2500,compare_cents:null};
const coupon=(value,extra={})=>({id:2,code:'NOEL',kind:'percent',value,product_id:null,active:true,...extra});
test('existing prices are unchanged without code',()=>{
  const line=priceLine(product,'',null);
  assert.equal(line.final_cents,1499); assert.equal(line.saved_cents,1001);
});
test('weaker coupon never stacks on sale price',()=>{
  const line=priceLine(product,'NOEL',coupon(30));
  assert.equal(line.final_cents,1499); assert.equal(line.code_status,'better_offer');assert.equal(line.promo_code,null);
});
test('stronger code replaces sale and compares regular price',()=>{
  const line=priceLine(product,'NOEL',coupon(50));
  assert.equal(line.final_cents,1250);assert.equal(line.saved_cents,1250);assert.equal(line.promo_code,'NOEL');assert.equal(line.promo_code_id,2);
});
test('regular price percentage and fixed euros',()=>{
  assert.equal(priceLine(regular,'NOEL',coupon(20)).final_cents,2000);
  assert.equal(priceLine(regular,'NOEL',coupon(300,{kind:'fixed'})).final_cents,2200);
});
test('fixed amount cannot make an article free',()=>{
  assert.equal(priceLine(regular,'NOEL',coupon(999999,{kind:'fixed'})).final_cents,50);
});
test('ineligible, invalid and inactive codes are rejected',()=>{
  for(const c of [null,coupon(30,{active:false}),coupon(30,{product_id:3}),coupon(30,{code:'OTHER'})]) {
    const line=priceLine(product,'NOEL',c);
    assert.equal(line.code_status,'invalid');assert.equal(line.final_cents,1499);
  }
});
test('each item has its own single code and duplicate ids are deduplicated',()=>{
  const c=parseCart({ids:[1,'2',1],codes:{1:' noel ',2:'PARTNER'}});
  assert.deepEqual(c.ids,[1,2]);assert.equal(c.codes[1],'NOEL');assert.equal(c.codes[2],'PARTNER');
  assert.throws(()=>parseCart({ids:[1],codes:{1:['NOEL','OTHER']}}));
  assert.throws(()=>parseCart({ids:[1.5]}));assert.throws(()=>parseCart({ids:['1foo']}));
  assert.throws(()=>parseCart({ids:[]}));
});
test('code rounding and one-cent prices are safe',()=>{
  assert.equal(priceLine({...regular,price_cents:999},'NOEL',coupon(10)).final_cents,899);
  assert.equal(priceLine({...regular,price_cents:20},'NOEL',coupon(99)).final_cents,20);
  assert.equal(normalizeCode(' noel '),'NOEL');
});
