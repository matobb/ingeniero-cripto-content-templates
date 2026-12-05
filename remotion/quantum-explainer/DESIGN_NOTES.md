# Quantum explainer — visual system

## Formats
- 16:9 1920×1080, 30 fps, Spanish and English (for X).
- 9:16 1080×1920, 30 fps, Spanish only (TikTok and Reels; Instagram feed uses a 4:5 center crop). There is no separate 4:5 file and no 9:16 English version.
- 9:16 safe intersection: x 0–940, y 285–1540 (TikTok/Reels top 150, bottom 380, right 140, plus the 4:5 crop at y 285–1635).

## Palette and type (Ingeniero Cripto)
- Background `#070D1C`, surface `#12233D`, text `#FFFFFF` / `#C5CFDB` / `#8FA0B5`, accent `#4AE7C7`. Violet `#5B3FD9` only on the Gibbon hash seal.
- Orange `#F5A623` only where the script asks (exposed keys, “impossible today”, cutoff line, estimate sign).
- Titles: Orbitron. Body and UI: Space Grotesk. Notes: Inter.
- Place the font files in `public/` as described in `fonts/README.md` at the repo root.

## Motion
- Ease-out `cubic-bezier(0.16, 1, 0.3, 1)`, long holds, one coordinated gesture around two-thirds of each scene (see `beat()` in `src/theme.ts`).
- Full-screen scenes in sequence, never a grid or sampler.

## Brand close
- `ICLockup`: `public/logos/ic_icon.svg` + Orbitron “Ingeniero Cripto” + `@ingcripto`.

## Script
- On-screen facts live in `src/v5/copyV5.ts`.
- Scene 10: Gibbon is the archive of Cardano’s history, not the signature upgrade. No key-swap in that scene (the past cannot be re-signed; the upgrade is a separate step).
- On this piece, the line “Contenido educativo, no es consejo financiero” / “Educational content. Not financial advice” is omitted. Tips, the site URL and the brand stay.
- No voiceover. Facts that would have been spoken appear as short support lines or captions.
- An optional opinion line about Hoskinson/China is omitted.

## Music
- See `MUSIC_LICENSE.md`. The audio file is not bundled; download it yourself and place it at `public/music/Kevin_MacLeod_-_Floating_Cities.mp3`.

## Media not bundled
- Scene stills expected at `public/img/{name}_{16x9|9x16}.jpg`.
- Third-party logos expected at `public/logos/` (`btc_symbol.svg`, `eth_diamond_purple.svg`, `ada_horizontal_white.svg`, `midnight_logo_light.svg`). Use official brand assets and respect their terms. The Ingeniero Cripto icon is included.
