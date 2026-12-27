
function rmbToChinese(numStr){
  numStr = String(numStr).trim().replace(/[,，\s元¥￥]/g,'');
  if(!numStr || !/^-?\d+(\.\d{1,2})?$/.test(numStr)) return '（请输入有效数字，最多两位小数）';
  const neg = numStr.startsWith('-');
  if(neg) numStr = numStr.slice(1);
  let [intPart, decPart=''] = numStr.split('.');
  intPart = intPart.replace(/^0+(?=\d)/,'');
  if(intPart.length > 12) return '（金额过大，请控制在千亿以内）';
  const digits = ['零','壹','贰','叁','肆','伍','陆','柒','捌','玖'];
  const units = ['','拾','佰','仟'];
  const groups = ['','万','亿','万亿'];
  function four(n){
    let s='', zero=false;
    for(let i=3;i>=0;i--){
      const d = Math.floor(n / Math.pow(10,i)) % 10;
      if(d === 0){ if(s) zero=true; }
      else { if(zero){ s+='零'; zero=false; } s += digits[d] + units[i]; }
    }
    return s;
  }
  const nInt = Number(intPart);
  let intStr = '';
  if(nInt === 0){ intStr = ''; }
  else {
    const parts = [];
    let tmp = intPart;
    while(tmp.length > 0){ parts.unshift(tmp.slice(-4)); tmp = tmp.slice(0, -4); }
    let needZero = false;
    for(let i=0;i<parts.length;i++){
      const g = parts[i];
      if(g === '0000'){ needZero = true; continue; }
      const gNum = Number(g);
      if(needZero || (intStr && gNum < 1000)) intStr += '零';
      intStr += four(gNum) + groups[parts.length - 1 - i];
      needZero = false;
    }
  }
  let decStr = '';
  const jiao = Number(decPart[0] || 0), fen = Number(decPart[1] || 0);
  if(jiao === 0 && fen === 0){
    if(intStr || nInt === 0) return (neg && nInt!==0 ? '负' : '') + (intStr || '零') + '元整';
    return '零元整';
  }
  if(nInt === 0) intStr = '零元';
  else intStr += '元';
  if(jiao > 0) decStr += digits[jiao] + '角';
  else if(fen > 0 && nInt > 0) decStr += '零';
  if(fen > 0) decStr += digits[fen] + '分';
  return (neg ? '负' : '') + intStr + decStr;
}

function downloadCSV(filename, rows){
  const esc = v => '"' + String(v==null?'':v).replace(/"/g,'""') + '"';
  const csv = '\uFEFF' + rows.map(r => r.map(esc).join(',')).join('\r\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
}

const SHOP_TOOLS = {
  quote: {name:'报价单转Excel离线工具（自动核对金额标黄）', price:'¥19.9', url:'https://zhuankuai.com/o/bread/uOVj41Cwt',
    desc:'供应商发来的 PDF / 图片报价单在电脑本地转成 Excel，自动重算数量×单价，原单金额写错直接标黄；数字版约0.2秒/页，扫描件约6.5秒/页。'},
  huaben: {name:'小说转画本工具（自动识别说话人 + 按配音员分本Word）', price:'¥19.9（另含0元体验版）', url:'https://zhuankuai.com/o/bread/umsPIKsD',
    desc:'把小说稿在电脑本地自动分角色，支持同一配音员配多角合并成一份 Word 台本，附换声提示与字数统计；全程离线，书稿不上传。'},
  photo: {name:'离线相册整理助手（重复/连拍/模糊筛查，可还原）', price:'¥9.9（另含0元试用版）', url:'https://zhuankuai.com/o/bread/ukd2EdqDC',
    desc:'在电脑本地批量揪出完全重复副本、连拍相似和手抖模糊照片，只移入可还原隔离文件夹、绝不直接永久删除。'}
};

function renderShopPromo(kind){
  const el = document.getElementById('shopPromo');
  if(!el || !SHOP_TOOLS[kind]) return;
  const p = SHOP_TOOLS[kind];
  el.innerHTML = `<h3>需要电脑本地批量处理？看看配套离线工具</h3><p><b>${p.name}</b>（${p.price}）</p><p>${p.desc}</p><a class="btn" href="${p.url}" target="_blank" rel="noopener">查看离线工具详情 →</a>`;
}

document.addEventListener('DOMContentLoaded', () => {
  const nav = document.getElementById('navLinks');
  if(nav){
    nav.innerHTML = [
      ['index.html','全部免费工具'],['image-compress-kb.html','图片压缩KB'],['quote-generator-online.html','报价单生成'],
      ['amount-chinese.html','大写金额'],['tax-invoice-calc.html','税额计算'],['excel-list-compare.html','表格核对']
    ].map(([h,t])=>`<a href="${h}">${t}</a>`).join('');
  }
});
