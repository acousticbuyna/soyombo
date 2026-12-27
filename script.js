/* Unicode 18, Soyombo block. Labels follow the Unicode names of the bases.
   Doubled vowels denote the length mark. This is a learning transcription. */
const Soyombo = (() => {
  const cp = String.fromCodePoint;
  const bases = {
    a:0x11A50, ma:0x11A74, ra:0x11A7C, ya:0x11A7B, la:0x11A7D,
    ka:0x11A5C, na:0x11A6F, sa:0x11A81, pa:0x11A70, ba:0x11A72,
    ta:0x11A6B, da:0x11A6D, ga:0x11A5E, nga:0x11A60, sha:0x11A7F, ha:0x11A82
  };
  const marks = {a:0, i:0x11A51, ü:0x11A52, u:0x11A53, e:0x11A54,
                 o:0x11A55, ö:0x11A56, ai:0x11A57, au:0x11A58};
  const lengthMark=0x11A5B;
  const vowels=Object.keys(marks);
  const forms = new Map();
  const glyphs = new Map();
  for (const [base,code] of Object.entries(bases)) {
    for (const v of vowels) {
      for (const long of v.length===1 ? [false,true] : [false]) {
        const label=base.slice(0,-1)+v+(long?v:'');
        const chars=[code];
        if(marks[v]) chars.push(marks[v]);
        if(long) chars.push(lengthMark);
        const form={base,v,long,label,chars,text:cp(...chars)};
        forms.set(label,form);
        glyphs.set(form.text,form);
      }
    }
  }
  const units=[
    {name:['First letters','Эхний үсгүүд'],art:'valley',labels:'a ma ra ya la ka na sa'},
    {name:['Vowels','Эгшиг'],art:'lake',labels:'i ü u e o ö ai au'},
    {name:['More letters','Бусад үсэг'],art:'dusk',labels:'pa ba ta da ga nga sha ha'},
    {name:['Vowel signs','Эгшгийн тэмдэг'],art:'valley',labels:'mi me mu mo mü mö mai mau'},
    {name:['Long vowels','Урт эгшиг'],art:'lake',labels:'aa ii üü uu ee oo öö maa'},
    {name:['Mixed syllables','Холимог үе'],art:'dusk',labels:'ki tu ne bö nü so laa rii'}
  ].map((unit,n)=>({...unit,n,labels:unit.labels.split(' ')}));
  const cards=units.flatMap(unit=>unit.labels.map((id,index)=>({
    ...forms.get(id),unit:unit.n,index
  })));
  const cardById=new Map(cards.map(card=>[card.label,card]));
  const clues={
    a:['Two open curls sit below the triangle. The lower one curls in from the left.',
       'Гурвалжны доор хоёр задгай гогцоо бий. Доод гогцоо зүүн талаас дотогш эргэнэ.'],
    ma:['Look for the little closed circle under the upper curl.',
        'Дээд гогцооны доорх жижиг битүү дугуйг ажиглаарай.'],
    ra:['There is a second triangle near the bottom. Its tip points up.',
        'Доод хэсэгт орой нь дээш харсан хоёр дахь гурвалжин бий.'],
    ya:['The bottom looks like an arch with a flat floor.',
        'Доод хэсэг нь тэгш суурьтай нуман хаалга шиг харагдана.'],
    la:['A short upright stroke links the upper curl to a low arch.',
        'Дээд гогцоог доод нумтай богино босоо зураас холбоно.'],
    ka:['A hook curves upward on the left. The two tall strokes are joined in the middle.',
        'Зүүн талын дэгээ дээш харсан. Хоёр босоо зураас дундаа холбогдоно.'],
    na:['Look for a rounded loop to the left of two vertical strokes.',
        'Хоёр босоо зураасны зүүн талд битүү гогцоо бий.'],
    sa:['A slanted stroke turns into a small hook on the left.',
        'Ташуу зураас зүүн талдаа жижиг дэгээгээр төгсөнө.'],
    pa:['The open loop curves upward as it meets the right stem.',
        'Задгай гогцоо баруун талын босоо зураастай нийлэхдээ дээш мурийна.'],
    ba:['Below the triangle is a single rounded shape with a gap at the top.',
        'Гурвалжны доор дээд талаараа задгай дугуй дүрс байна.'],
    ta:['A single open loop curves downward from the right stem.',
        'Баруун босоо зурааснаас нэг задгай гогцоо доош эргэнэ.'],
    da:['The rounded bend on the left does not touch the right stem.',
        'Зүүн талын нум баруун босоо зураастай нийлдэггүй.'],
    ga:['Look at the crossbar. Its left end has a rounded cap.',
        'Хөндлөн зураасны зүүн үзүүр бөөрөнхий байна.'],
    nga:['The horizontal bar ends in a straight, short upright on the left.',
         'Хөндлөн зураас зүүн талдаа богино босоо зураасаар төгсөнө.'],
    sha:['Two diagonal strokes form a cross against the right stem.',
         'Хоёр ташуу зураас баруун босоо зураасны дэргэд солбилцоно.'],
    ha:['Look for a small arch tucked beneath the crossed strokes.',
        'Солбисон зураасны доор жижиг нум бий.']
  };
  function read(input) {
    const key=input.normalize('NFC').trim().toLowerCase();
    return forms.get(key) || glyphs.get(key);
  }
  function compose(base,v,long) {
    return forms.get(base.slice(0,-1)+v+(long&&v.length===1?v:''));
  }
  function translate(line) {
    const parts=line.trim().split(/\s+/u);
    const tokens=parts.map(read);
    const bad=tokens.findIndex(tok=>!tok);
    return bad<0 ? {text:tokens.map(t=>t.text).join(' ')} : {error:parts[bad]};
  }
  function shuffle(list,rng=Math.random) {
    const copy=[...list];
    for(let i=copy.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1));
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  }
  // Keep the choice set stable while a learner switches modes or asks for help.
  function choices(item,rng=Math.random) {
    const pool=units[item.unit].labels.filter(id=>id!==item.label);
    return shuffle([item.label,...shuffle(pool,rng).slice(0,3)],rng);
  }
  return {bases,marks,forms,vowels,units,cards,cardById,clues,read,compose,translate,shuffle,choices};
})();
if(typeof module!=='undefined') module.exports=Soyombo;
