# Math Trail

An interactive, game-based maths journey for students, from the basics up to Class 10 (CBSE). It is available in English, Telugu and Hindi, on screen and with recorded voice.

Students travel a road map of 15 stops. Each stop opens with a curtain reveal of one "big idea", then a hands-on game: hopping frogs, balance scales, parabola cannons, a trig telescope, a mean seesaw, a probability lab and more. Every wrong answer is explained, read aloud and saved to a Mistake Notebook for revision.

## Run it

It's a static site with no build step. Serve the folder and open it in a browser:

```bash
python -m http.server 5178
```

Then visit http://localhost:5178.

## Features

- 15 games covering Integers, Fractions, Linear Equations, Real Numbers, Polynomials, Pairs of Linear Equations, Quadratics, AP, Coordinate Geometry, Triangles, Trigonometry, Areas of Circles, Surface Areas & Volumes, Statistics and Probability
- Mistake Notebook and Formula Wall for revision
- Background music, sound effects and voice explanations, each with its own on/off button (music and effects are generated in the browser; the voice uses recorded clips: English in audio/en, Tenglish in audio/te)
- English / Telugu / Hindi interface switch (in Hindi, the step-by-step explanations are in Hindi too)
- Progress, XP and stars saved in the browser

## Structure

```
index.html
css/style.css      base design system
css/motion.css     palette refresh and animation layer
js/core.js         helpers, state, sound, mascot, level engine
js/i18n.js         English, Telugu and Hindi text
js/hindi.js        Hindi for the lines inside the games (reword an English line there too)
js/audio.js        background music and voice
js/voice-te.js     which recorded clip speaks which English line
audio/en/*.mp3     English clips (text and times: audio/english-map.txt and audio/english-timestamps.txt in the maths repo)
audio/te/*.mp3     Tenglish clips (text and times: audio/tenglish-timestamps.txt in the maths repo)
js/games/*.js      the games
js/app.js          screens and router
```
