# Wordle

Guess the hidden 5-letter word in 6 tries. Every time you hit **Play** you get a new random word, with no daily limit.

**Play it here:** https://noahfgarrett.github.io/Wordle/

In **Wordle Battle**, choose **Standard Wordle** (6 guesses with colored tiles) or **Wordle500** (8 guesses with clue totals). Pick a number from 1 to 9,999,999. Friends who choose the same tab and number get the same word. Use **Share** after a game to compare scores. The result includes the mode, battle number, score and clues. Battles leave solo stats and streaks unchanged.

**Wordle500** gives you eight guesses at a random word with five distinct letters. Each row shows three counts. Exact means right letter and position, Moved means right letter in another spot, and Out counts unmatched letters. Aim for 5 · 0 · 0. Tap a submitted tile to cycle through red, yellow, green, and clear. Each mark belongs to that tile alone. The keyboard grays out every letter in a submitted guess regardless of your marks. You can still reuse those letters. A guess with five misses turns red immediately. Five exact matches turn the row green and open the results. Hard mode requires guesses to fit all previous totals. Wordle500 has its own statistics and shares only counts.

- All modes accept 12,713 guesses, including five-letter profanity and slurs
- Battle and default solo play use the standard list of 1,685 answers. Enable **NSFW** in Settings to allow the expanded list of 1,922 answers in new solo games. Wordle500 draws from the same selected pool and excludes answers with repeated letters.
- On-screen keyboard for phones, plus physical keyboard support
- Tap a tile in the current row to replace that letter or clear it with Backspace
- Tap **Voice** once and say a word or spell it aloud, one letter at a time or several together (“C R A N E”). Say “letter B” or “B as in banana” for a single letter. The listening message shows tentative letters while the tiles keep your entered spelling. Say “guess” followed by a whole word to replace a partial spelling. Tap a tile before speaking to replace its letter. Press Enter to submit a filled guess, or say a replacement. **Voice mode active** stays visible between turns, including while you think or edit a guess. With background conversation, end your phrase with **guess** and the word (for example, “guess lover”). Browser voice reconnects after each word. Local voice keeps one microphone stream open across guesses. If the phone requires a tap, use **Resume mic**. Tap **Stop voice** to finish.
- Under **Settings → Voice recognition**, Automatic uses Local voice on supported iPhones and iPads. Select Browser voice or Local voice to override it. The game also offers Local voice if the browser speech service is unavailable. The first setup downloads about 45 MB. On later visits, the game detects the saved model and opens it from this device. Tap **Local voice** when it says it’s ready.
- Enable **Auto-submit voice guesses** in Settings to submit confirmed words from either voice mode automatically.
- Stats, streaks and guess distribution saved in your browser
- Hard mode, light theme and a color-blind-friendly palette
- **Work Incognito Mode** in Settings changes the header and browser tab to Calculator and uses grayscale tiles and keys
- A static game with local speech assets loaded on demand

The expanded word list draws on [cuss](https://github.com/words/cuss), [wordfilter](https://github.com/dariusk/wordfilter), and [profanity-list](https://github.com/dsojevic/profanity-list). The license notice is included in `index.html`.

Local voice uses [vosk-browser 0.0.8](https://www.npmjs.com/package/vosk-browser/v/0.0.8) and the [Vosk small US English model](https://alphacephei.com/vosk/models), copyright 2020 Alpha Cephei Inc. The [Apache 2.0 license](voice/LICENSE-APACHE.txt) and [bundled UUID license](voice/LICENSE-UUID.txt) are included.
