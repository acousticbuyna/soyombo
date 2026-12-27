# Soyombo · Соёмбо бичиг

![A mountaintop monastery and prayer flags in a valley](art/valley.webp)

Learn to recognize, trace and type Soyombo characters. Switch between English and Mongolian at any time. All six lessons run in your browser.

Соёмбо бичгийн үсэг, үеийг таньж, дагуулан бичиж, өөрөө үе бүтээж сураарай. Монгол, англи хэлээр ашиглах боломжтой. Файлуудаа татаж авсан бол интернэтгүй үед ч хичээллэж болно.

## Try it

Download and extract the project, then open `index.html` in a modern browser. Keep the files and folders together. No account, installation or build step is needed.

1. Open **Library** and look at **ma**. Notice the closed circle under the upper curl.
2. Open **Free write**, enter `ma mi mii` in the bottom field and select **Add**. Find the vowel sign on the second form, then compare the right edge of the third form.
3. In **Practice**, choose **Vowel signs**. Try the quiz first, then write a label from memory or trace the shape.

## What you can practice

| Lesson | Cards |
| --- | --- |
| First letters | a, ma, ra, ya, la, ka, na, sa |
| Vowels | i, ü, u, e, o, ö, ai, au |
| More letters | pa, ba, ta, da, ga, nga, sha, ha |
| Vowel signs | mi, me, mu, mo, mü, mö, mai, mau |
| Long vowels | aa, ii, üü, uu, ee, oo, öö, maa |
| Mixed syllables | ki, tu, ne, bö, nü, so, laa, rii |

- In **Quiz**, use the number keys 1–4 or click an answer. A hint compares two forms. After a mistake, the card joins the review set.
- In **Type**, enter a Latin label or paste the Soyombo character. Press Enter to check and again to continue.
- In **Trace**, draw over the guide with a finger, pen or mouse. Hide the guide, compare the results yourself and select Done. The app records tracing separately from correct answers. It does not judge stroke order.
- In **Library**, inspect the Unicode sequence, bookmark a tricky form or practice your saved set.
- In **Free write**, choose from 16 bases and 16 vowel options including length variants. Copy the resulting Unicode text or save a UTF-8 text file. Another app may need a font with Soyombo support to display it.

When the browser allows local storage, it keeps your practice history, last card, bookmarks, language and writing draft on that device. Export important writing before clearing browser data. There is no analytics service or account sync.

## Scope and sources

This beginner set covers 48 lesson cards and 256 combinations in the writing pad. The combinations are exercises in how marks attach to letters. Some may be uncommon in actual words. Full word conversion, language-specific spelling rules, stacked consonants, final forms and translation are outside this version.

The labels use a simplified reading of Unicode names. We write UE as ü, OE as ö and double a vowel to indicate length. Pronunciation can vary by language. The lessons have not undergone independent linguistic review. Corrections with sources are welcome in either language.

- [The Unicode Standard, chapter 14, section 14.7 on Soyombo](https://unicode.org/versions/Unicode18.0.0/core-spec/chapter-14/) covers history, direction and syllable structure.
- [Unicode Soyombo code chart](https://www.unicode.org/charts/PDF/U11A50.pdf) lists the encoded characters and their names.

## Development

The static app consists of `index.html`, `style.css`, `script.js` (letter data and composition) and `app.js` (interaction and bilingual text). Keep the `art` and `fonts` directories alongside those files. For a local HTTP preview, run `python3 -m http.server 8000` in the folder containing `index.html` and open [localhost](http://localhost:8000/).

Run `node --test test.js` with a recent Node.js version for the lesson, encoding and offline resource checks. See [CONTRIBUTING.md](CONTRIBUTING.md) for testing and feedback.

## Credits and licensing

The code, documentation and original illustrations are provided under the [MIT license](LICENSE). Development and the three manuscript-inspired landscape illustrations used generative AI. The landscapes depict imagined places. Letter shapes come from the bundled Noto Sans Soyombo typeface. The favicon uses its head mark U+11A9E.

The font files carry the SIL Open Font License 1.1. Keep the included notices for [Noto Sans Soyombo](fonts/NotoSansSoyombo-OFL.txt), [Inter](fonts/Inter-OFL.txt) and [Lora](fonts/Lora-OFL.txt).
