# Contributing · Хамтран ажиллах

Suggestions in Mongolian and English are welcome.

Үсэг, галиг, тайлбарын алдаа олсон бол аль хичээлийн ямар карт дээр байгааг, хэрхэн засахыг эх сурвалжийн хамт бичээрэй. Монгол эсвэл англи хэлээр санал илгээж болно.

## Report a letter or spelling issue

Include the lesson, label and code points shown in the library. Specify whether the proposed reading is for Mongolian, Tibetan or Sanskrit. A source with a page number helps other readers check it. Please distinguish a local reading from a character's Unicode name.

## Report a display issue

Include the device, browser and a screenshot if possible. Describe the action, the result you expected and what you saw. Crop personal writing out of screenshots.

## Change the code

1. Keep a change focused on one issue. Add both English and Mongolian text for new controls.
2. Check the quiz, typing and tracing on a narrow and a wide screen. Try the Free write example `ma mi mii` and check the copied text.
3. Run `node --test test.js` and `node --check app.js` from the extracted project folder.
4. Open a pull request with a short explanation, a source for changes to script data and the checks you ran.

The app should keep working offline. Include attribution and license information for any added assets.
