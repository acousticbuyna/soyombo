const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = fs.existsSync(path.join(__dirname, 'index.html')) ? __dirname : path.join(__dirname, 'dist');
const S = require(path.join(root, 'script.js'));
const cp = String.fromCodePoint;

test('every lesson has eight distinct usable cards, bilingual names and artwork', () => {
  assert.equal(S.units.length, 6);
  assert.equal(S.cardById.size, 48);
  assert.equal(S.cards.length, 48);
  for (const unit of S.units) {
    assert.equal(unit.labels.length, 8);
    assert.ok(unit.name.length === 2 && unit.name.every(Boolean));
    assert.ok(fs.existsSync(path.join(root, 'art', unit.art + '.webp')));
    unit.labels.forEach((label, index) => {
      const card = S.cardById.get(label);
      assert.equal(card.unit, unit.n);
      assert.equal(card.index, index);
      assert.equal(card.text, S.read(label).text);
      assert.equal(S.clues[card.base].length, 2);
    });
  }
});

test('a four-answer quiz always has one correct choice and preserves lesson order', () => {
  for (const card of S.cards) {
    const unit = S.units[card.unit];
    const labels = unit.labels.slice();
    for (const n of [0, 0.25, 0.5, 0.75, 0.99999]) {
      const options = S.choices(card, () => n);
      assert.equal(options.length, 4);
      assert.equal(new Set(options).size, 4);
      assert.ok(options.includes(card.label));
      assert.ok(options.every(label => labels.includes(label)));
    }
    assert.deepEqual(unit.labels, labels);
  }
});

test('independent vowels use letter A as a carrier', () => {
  assert.deepEqual(S.read('a').chars, [0x11a50]);
  ['i','ü','u','e','o','ö','ai','au'].forEach((label,i) => {
    assert.deepEqual(S.read(label).chars, [0x11a50,0x11a51+i]);
  });
});

test('ma, mi, mii and maa put length at the end of the sequence', () => {
  assert.deepEqual(S.read('ma').chars, [0x11a74]);
  assert.deepEqual(S.read('mi').chars, [0x11a74,0x11a51]);
  assert.deepEqual(S.read('mii').chars, [0x11a74,0x11a51,0x11a5b]);
  assert.deepEqual(S.read('maa').chars, [0x11a74,0x11a5b]);
  assert.equal(S.compose('ma','ai',true).label, 'mai');
  assert.equal(S.compose('ma','au',true).label, 'mau');
});

test('all 256 forms round-trip through both Latin and Soyombo input', () => {
  assert.equal(S.forms.size, 256);
  const values = new Set();
  for (const [id, f] of S.forms) {
    assert.equal(S.read(id.toUpperCase()), f);
    assert.equal(S.read(f.text), f);
    assert.equal(S.compose(f.base, f.v, f.long), f);
    assert.equal(f.text, cp(...f.chars));
    values.add(f.text);
  }
  assert.equal(values.size, 256);
});

test('mixed input handles whitespace and decomposed vowels', () => {
  const result = S.translate('  MA  mi\n' + cp(0x11a74, 0x11a51, 0x11a5b) + '   mu\u0308 mo\u0308  ');
  assert.equal(result.text, ['ma','mi','mii','mü','mö'].map(x => S.read(x).text).join(' '));
});

test('unknown input does not give a partial result', () => {
  assert.deepEqual(S.translate('ma hello mi'), {error:'hello'});
  assert.equal(S.read(''), undefined);
  assert.equal(S.read(cp(0x11a51)), undefined);
  assert.equal(S.read('maii'), undefined);
});

test('offline styles, scripts, illustrations, fonts and notices are present', () => {
  const local = file => fs.readFileSync(path.join(root, file), 'utf8');
  const resources = [...local('style.css').matchAll(/url\(([^)]+)\)/g),
    ...local('index.html').matchAll(/(?:src|href)="([^"]+)"/g)]
    .map(m => m[1].replace(/['"]/g,'')).filter(x => !x.startsWith('#'));
  for (const name of ['Lora', 'Inter', 'NotoSansSoyombo']) {
    assert.match(local('fonts/' + name + '-OFL.txt'), /OPEN FONT LICENSE/i);
  }
  for (const file of resources) {
    assert.doesNotMatch(file,/^(?:https?:|\/)/);
    assert.ok(fs.statSync(path.join(root,file)).size > 0);
  }
});
