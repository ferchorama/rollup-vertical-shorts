---
name: rollup-vertical-shorts
description: Cuts a 60-90 s vertical (1080x1920) viral short for X from a Rollup long-form episode. Covers word-level cutting on the source audio, a static face crop per shot with hard re-centre cuts, 100/115 % punch-ins, mostly plain cuts with at most one blinds transition, cold-intro captions in X's safe zone, word-anchored Lucide motion graphics with a distinct visual approach per short, no music (voice + two whoosh takes) at -14 LUFS, and a full QC pack. Use for "make clip #N vertical", "cut a short / reel / viral clip for X", "9:16 version of this clip", or any vertical short from a long video plus a clip doc.
---

# The Rollup: vertical shorts for X (60-90 s)

The first build was Mustafa Al-Bassam (Celestia), clip C01 "bug bounty", Dec 2026. Every rule below
comes from a mistake made or caught on that clip. The working project is in
`<work>`, the per-clip working folder of the project being built, this skill holds clean copies of its tools.

## Where your files go

Never inside this skill's folder. Pick the project folder in this order:
1. **A folder the user names** for this job: use it.
2. **Otherwise `vertical_root`** in `~/.rollup-local.json`, the one per-machine settings file every Rollup
   skill reads (also `ROLLUP_VERTICAL_ROOT` as an environment variable).
3. **Still unknown:** ask the user once where vertical films should live, then save the answer so no
   later session asks again:
   `python -c "import json,os,sys;p=os.path.expanduser('~/.rollup-local.json');d=json.load(open(p)) if os.path.exists(p) else {};d['vertical_root']=sys.argv[1];json.dump(d,open(p,'w'),indent=2)" "<their folder>"`

Inside it, one dated folder per job: `<vertical root>/<date>/<Episode> shorts/` is `<work>`, with one
sub-folder per clip (`c01/`, `c02/`…, each holding its `tools/` copy and `short.json`) and the shared
`remotion/`. Finals go at the date root, `<vertical root>/<date>/`, named by the clip and a version
that only goes up; never into `vertical/work/`.
Venvs, model caches and toolchains go in the project folder too, never in the skill or the user profile.
Say the folder you used in your reply.

## 0. Non-negotiables (from the brief and user feedback)

* **The video file is the source of truth.** Use the `.srt` and the clip `.md` only as leads. On
  C01 the SRT timestamps were off and the text was partly in Spanish ("pero las empresas…"), and
  Whisper hears "P2P" as "PHP". Re-transcribe, and cut on word boundaries.
* **Length is 60-90 s.** Speech alone in the first cut was 53.9 s, so it was rejected; v2 is 69.4 s.
* **Drop the candidate that reuses the long video's own hook.** The episode's cold open is the hook
  of the long-form video, so a short built on it duplicates it. Check the first ~30 s of the episode
  (before "welcome back to The Rollup") against each candidate.
* **Budget the episode across the whole series.** One episode usually yields about 8 shorts, so each short may use
  **only its own candidate's material** plus neutral lead-ins such as a host question.
  * Before cutting, map every source range against all the other candidates' ranges. Doc times are approximate, so
    locate them in the word-level transcript or the SRT text.
  * Never borrow another short's hook line, number or headline claim.
  * Don't reuse a full-screen graphic concept across shorts in the same series.
* **No tracking or pans.** Use a static crop per shot, centred on the active speaker by face
  detection. Re-centre with a hard cut, and alternate 100 % and ~115 % scale.
* **No flash-forward hook section.** The user's final call: vertical shorts open directly on the start of the
  chosen segment and run it in order. Do not cut a hook line from later in the clip and repeat it.
  * C01 v4 starts on "Here's the interesting thing, right?…".
  * The first seconds must still hold: name tag on the first pieces, then the first motion graphic by about 3 s.
  * Earlier attempts and why they were rejected:
    * v1-v2 opened with "The cost of that has collapsed 100x" ("zero hook or virality value").
    * v3 used a $1M → $10K flash-forward ("no hook section that expands later on").
  * Restore lines the segment needs (v4: "…so easy to find. The sheer cost of finding them has dropped.") rather
    than borrowing.
* **Hook in 1-2 s.** Put a pattern interrupt (cut, graphic or punch-in) every 3-5 s. Trim filler and
  end on a payoff.
* **Use motion graphics that animate what is being said.** The user rejected "info cards only" with
  "I saw no motion graphics". Every string must be verified against the transcript.
* **Icons come from Lucide only** (`lucide-react`, https://github.com/lucide-icons/lucide). Never
  draw pictograms yourself. You may draw the motion around them: rings, sweeps, beams, link lines,
  bars.
* **Captions must never overlap a face, in any frame.** The user caught this on v1, and
  `overlap_scan.py` is now a gate.
* **Keep captions small.** The user said "Use smaller captions". 84 px claim size on 1080 width is
  right; 110 px was too big.
* **Give the hosts real participation.** Their question setting up the topic goes right after the
  hook, plus any interjections. Do not name a host on screen unless the identity is confirmed. Andy
  and Robbie are the hosts, but which seat is whose must be checked.
* **Use the GPU wherever it is faster:**
  * faster-whisper large-v3 in fp16 on CUDA;
  * MMS_FA wav2vec2 on CUDA;
  * Real-ESRGAN fp16;
  * `-hwaccel cuda` decode and `h264_nvenc` encode;
  * Remotion with `--gl=angle`.
* **Keep all files and dependencies inside the clip's work folder.** That means venvs, model caches
  (`TORCH_HOME`) and node_modules. Skills and kits are imported read-only and never modified.
* **Work only on clip #1 until the user green-lights it.**
* **No background music** (user, after C01 v4: "Remove background music"). `music.enabled: false`; the short ends
  `end_tail_s` (0.8 s) after the last word. The music machinery in §7 stays for a short that asks for it.
* **Plain cuts only: no transitions** (user: "reduce the number of transitions, more plain cuts", then on C03
  "I do not want the transition after Andy's sentence").
  * `max_transitions: 0`. Every cut is a hard cut; the blinds code stays for a short that explicitly asks for one.
  * `cutaway_wipe: false`: full-frame cutaways hard-cut in and out.
* **Attribute lines by the camera, not the clip doc.** On C04 the doc gave the "agents donate to politicians / digital
  avatars / shadow influence" passage to the guest; the source camera sat on the hosts' two-shot for that whole
  stretch (1425.8-1477.1 s) and a zoomed frame strip showed the left host's mouth moving. The guest's reply ("that's a
  very valid concern… as I said…") confirms it. Check `shots.json` camera cuts + a mouth strip for every long passage.
* **Hosts:** in the Mustafa episode the right-seat host (curly hair, glasses) is **Andy** (user, 2026-12-04). The left
  seat is unconfirmed: don't name him on screen.
* **Sound effects: Earshot only** (user 2026-12-08), from this skill's `assets/sfx` (made by
  `scripts/earshot_sfx.py`, set `shorts`). Whooshes plus a few soft accents are allowed; see §7b.
* **Every short in a series gets its own approach to animation, graphics and storytelling** (user, on C03).
  Don't reuse another short's graphic types or backdrop; design new ones from that clip's own images (C03: a war map
  for "the Western Front", a paper access form + stamp for "you have to apply", key-holder plates for "who controls").
  Give the short a story shape and let the cutaway labels carry it (C03: `I · THE FRONT LINE`, `II · THE GATE`,
  `III · THE KEYS`).

## 0b. Rule register (every rule the user has set or a mistake has taught; one line each)

This is the checklist. Each rule says where it came from and how to check it. Details live in the sections cited.
**`scripts/rules_check.py SHORT_DIR` automates the rules marked ⚙ and must exit 0 after `plan.py`, before render.**
A rule that the user states in a message goes in this table the same turn, with its date and quote.

### Content and truth
| # | Rule | Origin | Check |
|---|---|---|---|
| C1 | Each short uses only its own clip's material, never another short's hook, number or claim | series budget | map source ranges against all candidates |
| C2 | Every on-screen string is backed by the transcript (`evidence`), and unverified claims are left out | brief | plan.py exits on missing evidence |
| C3 | No decorative numbers: never print a value that wasn't spoken or sourced (64°, 28°, 72% were caught) | C06/C07 stills | grep tsx for `°`, `%`, `Math.round(` |
| C4 | Attribute lines by camera and voice, not the doc. If the camera is on a host, the host is speaking | C04, C07 ("graphics with andy's voice") | shots.json plus a mouth strip; never hide a host's whole line under a cutaway |
| C5 | Name only confirmed hosts. Mustafa ep: right seat = Andy; left seat unnamed | user | — |
| C6 | Flag every on-screen fact that is not spoken, and every reconstruction, in the report | C03, C08 terminal | report |

### Cut and sound
| # | Rule | Origin | Check |
|---|---|---|---|
| S1 | 60–90 s, opening directly on the segment's start; no flash-forward hook | C01 v1–v4 | duration in qc_report |
| S2 | Frame 0 is the guest or a host on camera, never a graphic ⚙ | user 2026-12-04 | R-open |
| S3 | No stammers, repeats or in-sentence pauses; tightest in the hook | user | `stammer_scan.py`, `gap_scan.py` |
| S4 | No restart fragments at piece edges ("an–", "th–", "and it's why we, like,") | C05 v2, C07 | `edge_scan.py`; CTC (`ctc.py`) decides between candidates |
| S5 | Transcript diffs in QC are checked with CTC before they are called errors ("rules" vs "jewels") | C07/C08 QC | `ctc.py` loss gap > ~4 nats is decisive |
| S6 | No music ⚙; every sound on the sfx track is an Earshot take from `assets/sfx` (listed in its `sfx_manifest.json`) | user; Earshot 2026-12-08 | R-music; `audit_audio.py` |
| S7 | −14 LUFS integrated, true peak ≤ −1 dBTP | brief | qc_report loudness |
| S8 | Plain hard cuts only, with no transitions ⚙ | user, C01/C03 | R-trans |
| S9 | Scale changes alternate 100/115/130 along a chain, with no same-scale jump cuts; 130 % never under a band | C05–C08 | `scale_jump_scan.py` |
| S10 | No speaker flash before a jump cut: full-frame graphics start and end ON a picture cut ⚙ | user 2026-12-04 | R-snap (plan.py snaps automatically) |
| S11 | Every cut must remove something audible: no cut for silence or a breath. Continuous source = one shot; very short fragments (< 0.6 s) between two cuts are dropped if the meaning survives | user 2026-12-04, C07 v3 ("too many cuts in mustafa's speech", "Specially after: we went to great lengths": that cut removed 0.27 s at −42 dB) | `cut_audit.py edl_spec.json wide16k.wav OFFSET` → 0 CLOSE; listen to or CTC-check every CHECK; report cuts/min |

### Graphics
| # | Rule | Origin | Check |
|---|---|---|---|
| G1 | House style = C06 v2 "user-friendly": everyday people, places and objects acting out a tiny story on the spoken word, white tags naming them, one plain-words chip | user 2026-12-04 ("use them from now on") | stills review against MotionGraphicsC06.tsx |
| G2 | Concrete, not abstract: no vectors, angle readouts, dot grids or concept boxes | C06 v1 rejected | stills review |
| G3 | Max 4 s per graphic ⚙ (snap overrun ≤ 3 frames), one phrase each, with the speaker visible between graphics | C07 v1 rejected | R-cap, R-gap |
| G4 | No graphic used twice in one video ⚙: not the same type and not a re-dressed shared scene | user 2026-12-04 | R-reuse, plus a code read for shared scenes |
| G5 | Each short in a series gets its own visual language | user, C03 | — |
| G6 | Continuous motion: nothing ever freezes | user 2026-12-04 | `motion_scan.py` → 0 pauses |
| G7 | Every beat lands inside its window with ≥ 0.6 s to read ⚙; nothing happens before frame 0 unless intended | C08 v1 compartmentalization | R-beats (`late_beats_ok` for intended exceptions) |
| G8 | Bands are centred in the frame (`cx` 540) ⚙, and their content stays inside 40..960 of the 1000-px panel | user ×2 ("offset") | R-centre plus the last-beat still of every band |
| G9 | No overlaps: elements never cross each other or scenery; moving groups keep order and arc over obstacles; dropped things stop above their target | C07 rulebook and fork | stills at 4–5 points of every graphic |
| G10 | Captions never overlap a face; chips and labels stay clear of the caption zone (above ~1150 px) | user, C07 module | `overlap_scan.py` → 0 frames |
| G13 | Full-frame graphics never touch the captions: nothing in a cutaway below ~1100 px (the camera push adds ~7 %); put chips under the heading, not under the diagram | user 2026-12-04, C08 v3 hub ("captions collide with the motion graphics") | `cutaway_caption_scan.py props.json VIDEO short.json` → 0 runs (real hits 0.31–0.41, caption-glow noise ≤ 0.03) |
| G11 | Lucide icons only; display type white; never text-only graphics | user | code read |
| G12 | Band geometry is sized to the 200-px band (worst-case rotation and exit motion included) | C06/C07 stills | stills |
| G14 | Every graphic depicts the sentence being spoken, drawn on at its key word; colours complement the background theme (blueprint: white line + safety orange #FF7A1A, blue knockout halos); legibility comes from halos, not opaque backings (see G16). Applies to faceless VO films too | user 2026-12-07 ("the foreground motion graphics are not related to what is spoken nor have complementary colors") | one still per sentence: the drawing names what the caption says |
| G15 | Every vertical film ends on the end screen: @therollupco + 3 recap numbers + THE ROLLUP, Clav Pump layout (VO end + 0.4 s, 2.5 s hold), restyled to the film's theme, captions off, whoosh on it | user 2026-12-07 ("Do not forget to add the end screen") | last-frame still; duration = VO end + 2.9 s |
| G16 | Foreground never covers an animated background and never points at it: no opaque panels, NO callout circles/rings/spotlights around background items. Split the frame (background subject whole in the upper half; detail on a lightly faded lower area, haloed labels). Both layers run on ONE drive clock: each sentence start kicks the background mechanism (snap, ease, settle) and every foreground oscillator reads the same clock, so they move on the same frame; cap kicks under half the tooth pitch | user 2026-12-07 ("motion graphics cover the beautiful background"; "That animated circle that focuses the items in the background is a no no"; "There should be animations that work together in the background and foreground") | stills: subject fully visible, no ring; frame strip across a sentence change shows bg + fg moving together; clock-check.mjs peak deg/frame < half pitch |

### Process and delivery
| # | Rule | Origin | Check |
|---|---|---|---|
| P1 | Look before you render: bundle once (`npx remotion bundle`), then stills of every graphic at entry, mid, last beat and exit | repeated misses | hstack sheet |
| P2 | Never edit `remotion/src` while a render is bundling; it is safe once chrome-headless-shell is rendering | broken renders | — |
| P3 | Fixes ship as `_vN`; when the user says "this version", fix that file in place. **`out/` holds exactly one file per short:** once the new `_vN` passes QC, delete the previous one (user 2026-12-04: "there should not be superior versions to the ones you are rendering") | user | `ls out/*.mp4` shows one file per clip |
| P4 | QC images (contact sheet, side-by-side) are copied to `out/contactsheets/` | user | chain script |
| P5 | Report every check (motion, audio, overlap, loudness, transcript accuracy, rules_check) with numbers, never just "done"; say what was not verified | brief | — |
| P6 | Re-run `mix.py` after any re-plan that moves a cutaway edge (whooshes follow them) | C06–C08 snap | audit_audio hit times |
| P7 | Keep all files and deps in the project folder; use the GPU; never modify imported skills or kits (`rollup-cold-intro-remotion/SKILL.md` above all) | user | — |
| P8 | When a user rule arrives, apply it to every short in the series, not just the one named, and retrofit the delivered ones | 4 s cap, centring | rules_check over all short dirs |
| P9 | Never delete previous versions (date folder or archives) unless the user explicitly instructs that specific deletion; a past "get rid of old ones" or approval of a new version is not permission. New versions sit beside the old ones | user 2026-12-07 ("You shall never delete previous versions unless instructed to"), after Altman v1/v2 were removed unasked and restored | `ls` the date folder before/after every delivery: only additions |

**Cut density (S11):** C07 went from 34 picture cuts to 25 (18 visible) by closing six silent gaps (0.06–0.56 s, −27 to
−42 dB) and dropping a 0.46 s fragment ("on Celestia") that sat between two stammer cuts. `plan.py` now builds one
shot from a run of source-continuous pieces (`runs`). `split_over_s` is 7.0, so long merged takes don't get the
punch-in cut back. Gaps from −24 to −18 dB can be a stretched or repeated word ("power to… to change"), so they are
CHECK, never auto-closed. After merging, re-check per-piece `scale` overrides. Stale overrides made two same-scale
jumps, which `scale_jump_scan.py` caught.

**Code gotchas that broke bundles this week:**
* A `// comment` placed inside a one-line JSX `style={{…}}` comments out the rest of the line.
* Writing `'\n'` into a TSX string through a Python heredoc can produce a real newline, and so an unterminated
  string. Use `chr(92) + 'n'`.
* `remotion still` with the `src/index.ts` entry re-bundles on every call. Bundle once and pass the bundle dir.

## 1. Pipeline (each step is a tool in `scripts/`)

**Setup on any computer.** From the folder you work in, run `setup.ps1` (Windows) or
`bash setup.sh` (macOS, Linux, Git Bash); add `-Gpu` / `--gpu` for torch (word alignment and
Real-ESRGAN plates). It builds `.venv` in that folder from `requirements.txt` (Earshot is
installed from GitHub at the commit the shipped takes were made with), clones the sibling
skills `rollup-cold-intro` and `rollup-cold-intro-remotion` next to this one if they are
missing, records where your skills live in `~/.rollup-local.json`, and runs
`scripts/doctor.py`. `scripts/siblings.py` finds the sibling skills from anywhere, including
copies of `scripts/` inside a project; `kit_dir` / `remokit_dir` in `short.json` are optional
overrides. Nothing in the skill names a path on any particular computer.

Copy `scripts/` to `<work>/c01/tools/` and `remotion/` to `<work>/remotion/`, then copy
`examples/short.json` and fill it in.

| # | Step | Tool | Venv |
|---|------|------|------|
| 1 | Extract audio: wide window ±60 s around the clip, 16 kHz and 48 kHz | ffmpeg | — |
| 2 | Word ASR over the window (leads only) | `asr.py IN.wav OUT.json OFFSET` | kit |
| 3 | **Speech islands** (ground truth for cut points) | `islands.py wav16k offset t0 t1 OUT [quiet_db] [gap]` | kit |
| 4 | Camera cuts plus YuNet faces per frame (CUDA decode, 640x360) | `shots.py SRC T0 DUR OUT` | kit |
| 5 | Write `edl_spec.json` by hand from the island transcripts | — | — |
| 6 | Assemble the dialogue (pads become digital silence) | `assemble_dialog.py spec src48k.wav offset dialog.wav edl.json` | local |
| 7 | Per-piece re-ASR of the assembled dialogue (catches clipped words and filler leaks) | `asr_pieces.py edl.json dialog16k.wav` | kit |
| 7b | Stammer scan (long Whisper word + extra voiced bursts; text checks miss these) | `stammer_scan.py edl.json words_wide.json wide16k.wav OFFSET` | local |
| 7c | Edge scan (restart fragments before the first / after the last aligned word of a piece) | `edge_scan.py edl.json words_fa.json wide16k.wav OFFSET` | local |
| 9b | Scale-jump scan after every plan (same speaker + same punch-in + no cutaway = visible jump) | `scale_jump_scan.py SHORT_DIR` | local |
| 8 | Caption words: MMS_FA of the display text on `dialog.wav` | `caption_words.py edl.json dialog.wav words_cap.json` | local, `TORCH_HOME` set |
| 9 | Plan (segments, crops, transitions, music loop, captions, graphics, cards, tags) | `plan.py short.json` | local |
| 7d | **Cut audit**: close every cut that removes only silence/breath (set next `in` = previous `out`, drop the pad between) | `cut_audit.py edl_spec.json wide16k.wav OFFSET` (0 CLOSE) | local |
| 9c | **Rules gate** after every plan: 4 s cap, open on person, no reuse, beats in window, cutaway-on-cut snap, band centring, no music/transitions (§0b) | `rules_check.py SHORT_DIR` (must exit 0) | local |
| 15c | **Cutaway vs caption scan** on the delivered file (overlap_scan skips cutaways) | `cutaway_caption_scan.py props.json VIDEO short.json` (must exit 0) | KP (cv2) |
| 10 | Picture plates: crop, Real-ESRGAN 4x, area resize, NVENC | `plates.py short.json [--only K,..]` | kit |
| 11 | Mix: bed loop, LUFS pre-gain, sidechain duck, two-pass loudnorm | `mix.py short.json` | local |
| 12 | Stills for review | `node tools/stills.mjs ../c01/props.json public ../c01/stills 60,140 "" angle` | node |
| 13 | Render | `npx remotion render src/index.ts Short ../c01/picture.mp4 --props=../c01/props.json --gl=angle --concurrency=6` | node |
| 14 | Mux | see §8 | — |
| 15 | QC | `qc.py short.json FINAL ref.mp4 ref_t qc/` and `overlap_scan.py props.json FINAL` | kit |
| 15b | Deliver QC images: copy `contact_sheet_cuts.jpg` / `side_by_side_caption_style.jpg` to `out/contactsheets/` as `<FINAL name>_contact_sheet.jpg` / `_side_by_side.jpg` (user rule: never loose in `out/`) | `cp` | — |

Venvs:

* **"kit"** is `<work>/.rollup-env/cold-intro/venv` (the intro kit's environment, which now
  lives in the project being worked on, not inside the kit folder). It has faster-whisper,
  cv2 with YuNet, the Real-ESRGAN `upscale.process_shot`, and
  `introkit._cuda_dll_bootstrap()`. It has no soundfile or PIL, so use `wave` there.
* **"local"** is `<work>/.venv`, Python 3.12, with torch cu128, torchaudio, librosa, soundfile,
  pyloudnorm and pillow.

## 2. Cutting on gated audio: islands, not Whisper word ends

> **Fewer cuts (user rule, 2026-12-04: "there are too many cuts in mustafa's speech"; register S11).** Every picture
> cut has to earn its place by removing something you can *hear*: a stammer, a filler, a restart, a hesitation
> longer than ~0.6 s. Silence or a breath never justifies one.
> 1. **Cut sounds, not pauses.** After the stammer pass, run `cut_audit.py`. Every gap that is ≤ 0.6 s and quieter
>    than −24 dB vs speech gets closed: the next piece's `in` = the previous `out`, and any `pad` between them is
>    dropped. A gap of −24…−18 dB is CHECK. It may be a stretched or doubled word, so listen to it or CTC-check it.
> 2. **Continuous source = one shot.** `plan.py` merges source-continuous pieces of the same speaker into one segment.
>    There's no zoom change at their joins, and `split_over_s` 7.0 adds at most one punch-in in a long take.
> 3. **Drop fragments, don't frame them.** A piece under ~0.6 s with a cut on each side ("on Celestia", "which is,")
>    gets cut entirely if the sentence survives without it. Otherwise, merge it with a neighbour by keeping the gap.
> 4. **Prefer one big cut to three small ones.** If a sentence needs three or more stammer cuts within ~3 s, drop the
>    whole sentence, or the restart, rather than patching it.
> 5. **Hide the cuts you keep.** Put full-frame graphics over the densest stretch (cutaways snap to cuts, §6),
>    and alternate the zoom 100/115/130 on every visible cut.
> *Worked example, C07 v5 (user: "From 'If the rules of your chain …' to '…becomes economic' there are too many
> cuts").* The source was "…whoever has the most tokens gets to, gets to upgrade the chain or change the rules of the
> chain, then you're already, you're already screwed when it, when, um, AI … becomes economic", which made 5 visible
> cuts in 8 s. The fix had two parts:
> * Rule 4: drop the "gets to upgrade … rules of the chain" clause. The sentence still reads, and two stammer cuts
>   become one.
> * Rule 5: turn that stretch's band into a full-frame cutaway (whale → crown story) that starts on the cut before
>   "whoever" and ends on the cut to Andy. The three remaining stammer cuts are hidden.
>
> Result: 1 visible cut in that stretch, and 12 visible in the whole short (12.4/min), down from 18.
> 6. **Report the density:** picture cuts, visible cuts (not under a cutaway), cuts/min and the shortest shot. C07 went
>    from 34 cuts to 25 (18 visible, 24.8/min). Aim for visible cuts ≤ ~20/min and no shot under 0.6 s, unless it
>    removes a stammer that can't be avoided.

Rollup masters are noise-gated, so between phrases the track is **digital silence**.

* Whisper word `end` times absorb the following pause.
* Whisper and forced alignment (FA) disagreed by up to 0.8 s on C01.
* Cuts placed on Whisper ends clipped words or leaked fragments: "um", "like", "said", "exactly",
  "yeah".

Rule: split the source into **speech islands** (≥ 60 ms below −55 dB) and transcribe each island on
its own (`islands.py`).

* A cut goes **in an island gap**. Use the island's own `t`/`e` with about −0.02 s / +0.03 s margin,
  as long as it stays clear of the neighbouring island.
* Use FA boundaries (`align.py`, MMS_FA) only for the rare cut that must fall *inside* an island.
* Write explicit `in`/`out` source times in `edl_spec.json`. Do not snap automatically: the old
  `edl.py` snapping is superseded.
* `pad` adds breathing room after a sentence. It is inserted as **digital silence** while the picture
  keeps running. Source "silence" is often not silent (−33 to −45 dB room tone or breaths), and
  `assemble_dialog.py` reports those cases.
* Raised-cosine 10 ms edges on every piece remove clicks.
* **Swallowed last words.** On C01, "…have access to **them**" sat about 15 dB under the rest of the sentence: it
  was at −45 to −50 dB and the gate closed on it. Under the music it sounded like a cut-off, and the user flagged
  it.
  * First check whether the word is there: look at a 40 ms RMS envelope and transcribe the island with and
    without the next sound.
  * If it is, lift it with per-piece clip gain, `"gain": [[src_t0, src_t1, +12]]` in `edl_spec.json`
    (20 ms ramps).
  * Timing does not change, so only a remix and remux are needed.
  * Scan every phrase end for this before the first delivery.
* Always run `asr_pieces.py` afterwards. Each piece must read exactly as its `text`, with no
  half-words at the edges.

To remove a stutter or filler *inside* a sentence, split it into two pieces around the bad island.
On C01 the host's "the internet is · is at risk" and "maybe you can just · again · help" were fixed
this way. The picture becomes a jump cut, and the 100/115 alternation turns it into a deliberate
punch-in.

## 3. Picture

* **Faces.** `shots.py` writes YuNet boxes for every frame plus HSV-histogram camera cuts.
  `short.json.faces` may list several files: one per source window, such as the hosts' earlier
  question and the guest's answer.
* **Picking the speaker.** `guest` takes the face nearest the frame centre; `hostL` and `hostR` take
  the leftmost and rightmost faces of the two-shot. Before choosing hostL or hostR, confirm the
  speaker with mouth-region frame-diff per second plus frame grabs. On C01 the left host's mouth
  energy was 4-6.7 and steady, while the right host only showed bursts.
* **Crop.** The crop is static per segment: the median face centre, with the face centre at
  `face_y_frac` 0.31 of crop height.
  * At 100 % on a 1280x720 source the crop is 404x720, so there is **no vertical freedom**.
  * At 115 % it is 352x626.
* **Face sampling is half-open**: `[src0, src0 + frames − 0.5 frame)`. Including the frame at the end time can
  pull in the next camera shot; on v4 that produced a false 0.80 drift on the last guest piece.
* **Drift check.** Every sampled face box must stay inside the crop, and the centre offset must be
  ≤ `recenter_over` (0.28) of the crop width. Otherwise split the segment with a re-centre cut.
* **Punch-ins.** Long pieces (> `split_over_s` 4.2 s) are split on the word gap nearest the middle,
  so a 100/115 punch-in lands on a breath.
* **Both hosts: never 100 %.** `scales_by_who` is `{hostL: [1.3, 1.15], hostR: [1.3, 1.15]}`. At 100 % the right host's
  chin grazed the shield panel by 20 px when he leaned forward.
* **Hosts sit low in the frame.** At 100 % the left host's chin landed at y≈1070, which ate the
  graphics band. Use `scales_by_who: {"hostL": [1.3, 1.15]}` so the hosts are never shown at 100 %.
* **Plates.** Each plate is `head` + in-sync frames + `tail`. The handles are consumed by the
  transitions. Plates come from the kit's Real-ESRGAN (`realesr-general-x4v3` + `wdn` at denoise
  0.5, fp16) and are encoded with NVENC QP 15. The last plate gets a `tpad` freeze to cover the music
  ring-out. The full C01 run took about 220 s for 38 segments on CUDA.

## 4. Transitions (`@remotion/transitions`)

* **Use blinds transitions only: bars, no swipes.** The user's final call; slides and the stinger wipe were rejected.
  * `remotion/src/Blinds.tsx` is a custom `TransitionPresentation`, 14 frames: 9 vertical slats of cold-intro ink,
    each with a 6 px palette edge.
  * The slats grow in place, staggered (`DMAX` 0.35), and are all fully closed at progress 0.5. The hard cut happens
    underneath, then the slats shrink away from the opposite edge. Nothing travels across the frame.
  * Bars are 1 px oversize so there are no seams.
  * Draw nothing at progress 0 or 1: a transition presentation can stay mounted after the transition, and any
    residue then sits on screen. The v3 stinger left a stripe that way.
* History: `from-bottom` slides dragged faces through the caption band (v1). A horizontal slide followed (v2), then a
  skewed stinger wipe (v3); both were replaced by blinds.
* `TransitionSeries` overlaps segments. Each segment's `durationInFrames` is `head + frames + tail`,
  with `tail(prev) + head(next) = N`. A/V sync then holds and the caption timeline is untouched.
* **Beat timing.** The transition midpoint `cut + (tail − head)/2` is nudged onto the nearest beat.
  Handles may not cross a source camera cut. If the handles cannot get within `max_beat_err_s`
  (0.12 s) of a beat, use a **hard cut**; on C01 one was 263 ms off.

## 5. Captions (cold-intro components, reused byte-identical)

* Copy `rollup-cold-intro-remotion/remotion/src/{Captions,Tag,Grain,util,types}` into
  `src/coldintro/`. Verify them with `SOURCE.sha256` and never edit them.
* **Layout.**
  * Lay out with `remokit.Layout` at width `2 * center_x`, with `align=center`.
  * Use **one claim size for the whole short** (rule 050, `fit_claim_size`).
  * `caption_size_anton` 100 gives an 84 px claim; `caption_size_playfair` is 64.
  * Guests use the Anton/Archivo claim style; hosts use the Instrument Serif italic voice style.
* **Pages.** A page holds ≤ 3 words and ≤ 2 rows, **measured** with `lay.tok` and `lay.wrap`. Break
  after sentence punctuation or before a pause over 0.3 s.
* **Position.** `caption_bottom` 1420, so the ink box is about y 1231-1420, x 102-918.
* **X safe zone** for QC: top 220, bottom 480, left 60, right 120. X's UI covers the right rail and
  the bottom 25 %.
* **Gold words** are the key numbers and terms; they get the highlight bar.
* **`voice` override.** An EDL piece can carry `"voice": "host"` when a host speaks over a shot of the guest (C03
  "Oh, really?"). The caption then uses the host style and colour (`colour_index.host`) while the picture stays on
  `who`.
* **Scrim.** A bottom gradient from 0.5 to 0.8, plus a light top gradient.

## 6. Motion graphics (`remotion/src/MotionGraphics.tsx`), configured in `short.json.mgs`

Each graphic is:

* **Anchored to a spoken word:** `piece` + `at` + `lead`, running to `until_piece` + `hold`.
  Keep `hold ≤ 0`: positive holds collided with the next graphic every time.
* **Built from internal beats, each one a word onset:** `beats: {"swap": [piece, "$10,000"]}`.
* **Backed by `evidence`:** verbatim transcript phrases. `plan.py` exits if one is missing.

There are two placements:

* **Band.** The band sits between the lowest chin of every shot it spans and the top of the caption
  ink. Its top is `max(mg_band_top, chin + 24)` and its height is `mg_band_h` = 200.
  * The chin is the **maximum** face-box bottom seen in the shot, not a percentile, because a lean must not reach
    the band.
  * `mg_chin_margin` is **56 px**. YuNet on the 640x360 source puts the chin about 45 px higher than YuNet on the
    upscaled render; at 24 px the right host's lean overlapped by 27 px, at 50 px by 1 px.
  * If the room left above the captions is short, the band shrinks (`mg_band_min_h` 170) instead of overlapping.
  * Content is laid out at 1000x240 and scaled.
  * The backing panel is rgba(8,8,14,0.62); without it the graphics were illegible over a grey shirt.
  * The guest's close-up chin sits at about 950-1000 px in 9:16, so the room is tight. `plan.py`
    exits if a band doesn't fit.
* **Cutaway.** A full-frame graphic over the voice, 3-4 s, wiping in from the left. The user loved these and asked for more; aim for 4 or more per 60-90 s short, spaced at least 5 s apart
  and alternating with band graphics. Use it for ideas
  with no number: a flood of reports, a human reading code, a balance of power. The speaker is hidden
  rather than overlapped. Captions stay on top.

| type | idea | Lucide icons | beats |
|---|---|---|---|
| `count` | 1→N× counter (hook) | ArrowDown | hit |
| `alert` | "X at risk" | Globe, TriangleAlert, plus pulse rings | risk |
| `bug` | bug bounty | Bug, Crosshair lock-on | lock, pay |
| `network` | shut down / steal funds | Server→ServerOff, Coins | shut, steal |
| `odometer` | $1,000,000 → $10,000 rolling digits | — | swap |
| `flood` (cutaway) | inundated with AI reports | FileWarning cards | — |
| `collapse` | bar chart that collapses | — | collapse |
| `code` (cutaway) | human reading code | Eye | big |
| `shield` | harden your systems | Shield→ShieldCheck, Lock | lock |
| `access` (cutaway) | both sides have access | Cpu, Swords, ShieldCheck, plus beams | big, both |
| `trophy` (cutaway) | "a year ago, the top prize, if you found a vulnerability" | CalendarClock (rewinding tick ring), Trophy plus rays, ScanSearch finding a Bug | top, vuln |
| `radar` | mass scan → found | Radar, Bug→CircleCheck, plus conic sweep | find |

C03 ("who holds the keys") types live in `remotion/src/MotionGraphicsC03.tsx`. The dispatcher in
`MotionGraphics.tsx` falls through to it, and it reuses the exported helpers (`Typed`, `Big`, `Pop`, `BandBox`, `Cutaway`):

| type | idea | Lucide icons | beats |
|---|---|---|---|
| `warmap` (cutaway, `bg: field`) | red front line sweeps across a tactical map, cyan trench digs in, hands go up | ChevronsLeft, Hand | front, trench, hands |
| `gate` | lab name chips → lock on the top-tier models → DEFENDERS through, everyone else struck out | Lock, ShieldCheck, Ban | a, b, lim, def |
| `dossier` (cutaway, `bg: ink`) | paper ACCESS REQUEST form typed field by field, APPROVED rubber stamp + shake | FileText, Hourglass | mythos, apply, celestia, got, scan |
| `ablit` | open-source model; lock shatters into ABLITERATED, outputs stack | Cpu, Lock→LockOpen, Swords, ScanSearch | ablit, attack, scan |
| `kinetic` (cutaway, `bg: ink`) | the question as kinetic type, one line per word onset (`text.l0..l5`, `beats.b0..b5`), last line red | — | b0…b5 |
| `allow` | 7 users, a portcullis drops on "gating", bars lift for 2 on "only" | User→UserCheck/UserX, Lock | gate, only |
| `keys` (cutaway, `bg: field`) | WHO CONTROLS + name plates sliding in on each name | KeyRound | control, access, sam, dario |
| `ballot` | NOT ELECTED rubber stamp | Vote | not |
| `ask` | closing question + HOW? / WHERE? chips | CircleHelp | who, how, where |

* `short.json.cutaway_types` lists every cutaway type, and must match `isCutaway` / `C03_CUTAWAYS` in the TSX.
  `plan.py` gives cutaways no band box, and `overlap_scan.py` skips them.
* `mgs[].bg` picks the cutaway backdrop: `grid` (C01 default), `field` (contour rings) or `ink` (plain).
* **Type rules (user rejected C03 v1 frames: "This looks awful", "This yellow text is horrendous"):**
  * **Display type is white.** Never set Archivo display lines in gold or another accent: the `Big` offset shadow in a
    second colour turns them muddy. Colour goes on icons, borders, rules and **solid highlight bars** (dark INK text on
    an accent bar, the same as the caption gold bars).
  * **Never dim old lines into a grey stack.** One phrase at a time; the previous one leaves.
  * **Nothing under ~30 px in band content** (×0.83 band scale ≈ 25 px on screen). Small mono sub-labels were unreadable.
  * **Two items never share a row unless the widths were checked.** v1's ABLITERATED ran into CYBER ATTACKS; put
    outputs on their own row.
  * **Every graphic animates an idea: diagram, chart, flow, icons in motion. Never text alone.** (User on the C03
    kinetic card: "is just text, there should always be animations, motion graphics, diagrams, charts etc.") It was
    replaced by `powertree`: an empty "?" seat, a key flies in → crown, power flows to THESE MODELS, the tree splits into
    GETS TO USE (cyan) / DOESN'T (red) on those words. Kinetic type alone is retired.
  * **Don't title a cutaway with the words the caption is showing at that moment**: the diagram carries the idea,
    the captions carry the words. (powertree dropped its "WHO SHOULD HAVE THE POWER?" title for this.)
  * **Kinetic type replaces the captions, never duplicates them.** `over_captions: true` draws the graphic above the
    caption layer (it covers it); the phrases (`text.lN`, `*word*` = bar) must cover every word spoken in the span.
    Anchors accept `"who#2"` for the second occurrence in a piece.
* **Look before you render.** `npx remotion still … --frame=N --scale=0.5` on every graphic's busiest beat, hstack them
  into a sheet and look at it. Every v1 problem above would have been caught this way.
* **Don't cut a filler out of the middle of a host's sentence on the same camera.** It makes a jump cut the user
  calls "unnecessary" (C03 "The attackers are, like, dominating"). Keep the take whole; verify the filler wording with
  `ctc.py`.
* **Transition speed (superseded: no transitions now):** the user first asked for a faster blinds, 8 frames.
* **When a band won't fit above the captions** (a forward lean puts the chin at ~1015-1085 at 100 %):
  * set a per-piece `"scale"` in the EDL (C04 piece 29 at 1.15 → chin 965; keep neighbours at the other scale so
    the punch-in still hides the cut). A lean can get *worse* at 1.3, so test, don't assume;
  * if no scale works (C04 payoff, chin 1060-1085), move that beat to a cutaway. C04 made the payoff a bookend: the
    hook's evolution row, now fully revealed (`evo` with `text.final: "1"`).
* **Graphics butting up end-to-start** trip `[plan] mg overlap`. Default `hold: -0.15` on everything but the last
  graphic, and `lead: 0` on a graphic that starts on the next piece's first word.
* C04 (`MotionGraphicsC04.tsx`, evolution theme, lime on a `cells` backdrop): `evo` (hook + bookend), `ladder` (the
  recurring band: Brain → Wallet → ShoppingCart → Sprout, `text.cur`), `autonomy`, `wealth`, `donate`, `avatar`,
  `playbook`, `shadow`, `customer`, `fittest`.
* C05 (`MotionGraphicsC05.tsx`, engineering schematic, Celestia violet `#A879FF`, its own `Bus` backdrop of flowing
  traces drawn inside each cutaway via `bg: 'ink'`): `pipe` (packets through a pipe, readout counts to the figure),
  `tbars` (two throughput bars at the spoken ratio + bracket chip), `stack` (EXECUTION / CONSENSUS / DATA slabs split
  on "modular", consensus struck, data lit), `gauge`, `economy` (bots → PAGE / API calls → ledger rows), `monolith`,
  `reexec` (10×10 validator grid lit by an execution wave, counter, throughput squeeze), `oneserver`, `scale`.
* **Dispatch chain for a new short:** each `CxxGraphic` falls through (`default:`) to the next short's component, and
  `MotionGraphics.tsx` imports each `Cxx_CUTAWAYS` into `isCutaway`. Add a stub `MotionGraphicsC0N.tsx` (returns null,
  empty cutaway list) before the real one so the chain typechecks. `short.json.cutaway_types` must list the same types.
* **When CTC rejects the intended wording, drop the piece, don't caption the guess.** C05: "Fibre is *the only*
  technology" / "modular is *the only* way" both scored as "any" (208 vs 230, 302 vs 324 nats). A caption that says
  what the audio doesn't is worse than losing the line; both pieces were cut and the story still flowed.
* **Hidden stammers (user caught one in C05 v1: "it has to be modular. I don't see how it can't b-b-be modular").**
  MMS_FA stretches a neighbouring word over the stammer, per-piece Whisper writes the clean sentence, and CTC still
  prefers the clean wording, so none of the text checks see it. What does: Whisper's own word span is long for its
  letters (that "be" lasted 0.72 s) **and** the audio inside it breaks into more voiced bursts than the word has
  syllables (4 bursts on "be"). Run `scripts/stammer_scan.py edl.json words_wide.json wide16k.wav OFFSET` after every
  EDL edit. Each hit is either a real stammer (fix it: end the piece before it, or join around it, e.g. C05 "a system
  where | the execution environment" to skip "one, one, one decoupled") or a Whisper span straddling two words (FA shows
  two normal-length words, e.g. "principle | of"); write down which. Don't try to settle a stammer with CTC; it
  can't tell "one" from "one one" (1.3 nats).
* **Edge stammers (user caught one in C05 v2: "after the phrase 'than anything else can' there is another stutter").**
  A restart fragment can sit *before a piece's first aligned word* or *after its last one*. Here an "an–" sat in the
  0.37 s between piece 15's `in` and its real "And". Word-span checks never look there, and Whisper hides the fragment
  in a stretched span. Run `scripts/edge_scan.py edl.json words_fa.json wide16k.wav OFFSET` after every EDL edit, too.
  - **What it flags:** a voiced run (> peak −30 dB) that is cut off from the word by a dip reaching true silence
    (< peak −40 dB).
  - **What it ignores:** a soft-only dip (−30 to −40 dB) before the word just means FA started the word late, as with
    C08 "How do you know", where FA squeezed "do" into 40 ms.
  - **How to fix a hit:** move `in`/`out` into the silent frame, at least 30 ms clear of the word. Print a frame map
    (`#` / `-` / `.` per 20 ms with a `|` at the FA word) to pick the frame.
  - **Fragments come in pairs across a cut.** C05 p15 tail and p16 lead each held a "th–", so the output read "that
    th– th– there". Fixing one edge isn't enough; rescan both sides.
  - **Pitch can't tell them apart:** fragments are as periodic as words (autocorrelation 0.6–0.8).
  - **CTC is weak here, but useful in one direction:** it names a lone burst (C06 "and" beat "be" by 4 nats) and can
    show a doubled word ties the clean text ("and and" 126.8 vs "and" 126.5). It cannot *clear* a fragment.
* C06 (`MotionGraphicsC06.tsx`, architect's blueprint, orange `#FF8A3D`, drafting grid drawn in-file): `diverge`
  (two vectors open an angle with a live degree readout), `middlemen`, `proto` (a building of people that links up,
  then fuses into a Brain), `misalign` (corporate vector rotates off the human one), `ledger`, `swap`.
  C07 (`MotionGraphicsC07.tsx`, commit graph, cyan `#2EE6FF`): `social`, `rulebook`, `fork` (branch rises, users
  migrate), `feature`, `module` (governance module pulled out of the stack), `whale` (token-weighted balance tips, the
  whale becomes a Bot), `feds` (labelled HIS HYPOTHETICAL: holdings bar past the 50 % line, chain turns red).
  C08 (`MotionGraphicsC08.tsx`, live terminal, mint `#39F5A0`, scanlines): `hub`, `term` (his account as typed lines,
  labelled RECONSTRUCTED, package names generic), `legit`, `rings`, `pillars`, `blast` (shared box: one owned → all
  owned; own boxes: damage contained).
* **Never edit `remotion/src` while a render is bundling.** C05's re-render failed because C06's file was written
  mid-bundle and imported a C07 module that didn't exist yet. Stub every module in the dispatch chain *before*
  launching any render, chain mux with `&&` so a failed render never overwrites a good file, and after
  stopping a render task kill the orphaned `node … remotion` and `chrome-headless-shell` processes too.
* **`anchor()` strips only `.,;:!`**: a word ending in "?" must be anchored as `"legit?"`. Evidence strings can't
  span punctuation (it becomes a double space): use "it went online", not "by itself, it went online".
* **A word too long for the caption** (kit fit floor is 90 units; "COMPARTMENTALIZATION" overflowed to 38-982 px):
  break it in the EDL text (`compartmental- ization`) rather than shrinking the whole short's caption size.
* **When a lean defeats a band at every scale** (C08 piece 7: chin 1013 at 1.15, 1039 at 1.0), drop that band rather
  than stack a third cutaway in a row; the face often is the stronger moment. Or start the next cutaway one piece
  earlier (C08 `blast` from piece 23).
* ~~When the camera leaves the speaker mid-answer, frame the visible host with `voice: guest` under a cutaway.~~
  **Wrong; withdrawn.** In C07 the "camera left the speaker" because *Andy* started talking. See "Check who is speaking
  when the camera cuts" below.
* **Product spellings follow the company, in captions too.** Celestia writes "Fibre"; the EDL `text` uses "Fibre" so
  captions and graphics agree (evidence strings in short.json then need the same spelling).
* **Scale chains:** a per-piece `scale` override can leave two neighbours on the same scale (a visible jump). Fix it
  with a third level (1.3) on a piece with no band graphic, or re-alternate the pieces after it (C05 pieces 24-29).
  1.3 lowers the chin by ~50 px, so on a band piece it can break the band (C08 p20 → "does not fit"). Put the 1.3 on
  the neighbour that has no band. **Audit after every plan, by piece, not by segment.** plan.py splits pieces for
  face re-centring, so segment indices drift away from piece indices. Parse the `segNN pNN who … xS.SS` lines in
  plan_log.txt. Flag same-scale neighbours with the same `who` that no cutaway covers. A who change is a camera
  change, not a jump. Gap-tightening splits (split_piece.py) are where these jumps appear.
* **Every short opens on a person, never a graphic (user rule, 2026-12-04).** Frame 0 must show the guest or a host
  on camera. A cutaway may not be anchored on the first word. Let the speaker say the hook line on camera, then bring
  the graphic in on a later word and re-anchor its beats (C06 diverge moved from "Agents" at 0.0 s to "humans" at
  1.83 s; its arrows draw on "humans" / "social"). Check after plan: no cutaway may have `from` < seg0 frames.
  C03/C04/C05 hold the face 1.9 / 2.3 / 1.4 s before their first cutaway.
* **Graphics: at most 4 s each, one phrase each, and concrete (user rule, 2026-12-04).** C07 v1 was rejected: "a mess,
  there is no coordination … no graphics should last more than 4 seconds". Its graphics ran 7–9 s back-to-back and
  drifted off the speech. C06 v1 was rejected as "very abstract and do not relate too much to what is been said"
  (vectors, angles, dot grids).
  - **Concrete:** storyboard phrase → *object*: the thing he names, at the word that names it. C06 v2: a robot crowd
    and a people crowd walking apart; a bank skimming coins from a payment; an office of employees whose lines fuse
    into one brain; two gears that slip; a corporation locked out of a chain, then swapped for a bot.
  - **Window:** start on the naming word. End with `hold` computed from word times (`end_word.e + ~0.3 − until_piece.t_out`).
  - **Beats:** every beat must land inside the window with ≥ 1 s left to read. A beat after the window never draws;
    use that to switch off parts of a long component.
  - **Speaker visible between graphics:** the guest or host's face carries the rest.
  - **Check after plan:** no mg `frames` > 120 at 30 fps.
* **Continuous movement: no graphic ever freezes (user rule, 2026-12-04: "Some motion graphic animations have
  pauses, this is unacceptable, they should have continuous movement").**
  - **Cause:** every element entered with `settle()`/`easeOutExpo()` and then held its final pose, and nothing moved
    underneath. Once the last beat landed, the frame froze until the cut.
  - **Fix, built into the shared components:**
    - `Cutaway` wraps its children in a camera: a *linear* push (scale 1.02 → 1.07 over the graphic's life) plus a
      slow two-axis sine drift. It never eases to a stop.
    - `BandBox` content drifts and pushes 2.5 % inside the static backing panel.
    - `Pop` icons breathe (±4 % scale) and float (±4 px) after they land, phase-offset by size so they don't pulse
      in lockstep.
    - `Chip` floats too.
  - **Per-graphic loops on top** (coins flowing, gears turning, people walking) carry the meaning; the wrappers only
    guarantee nothing stops.
  - **Verify on the render:** `scripts/motion_scan.py props.json picture.mp4 0.5 6 short.json` flags any run of ≥ 6
    frames with mean grey-level change < 0.5 inside the graphic's region. Calibrated on C06 proto: old code sat at
    0.29–0.33 once settled (only the backdrop grid scrolling); new code never drops below 0.79.
* **House style = the "user-friendly" C06 v2 look (user rule, 2026-12-04: "I loved the more user friendly motion
  graphics you used in …C06_ProtoAGI_9x16_v2.mp4, use them from now on").** Reference file:
  `remotion/src/MotionGraphicsC06.tsx` (Diverge, Middlemen, Proto, Misalign, Market). What makes them work:
  - **Everyday characters and places, not diagrams:** people (`User`/`Users`), robots (`Bot`), a shop (`Store`), a
    bank (`Landmark`), an office (`Building2`), wallets, coins, shopping bags, gears. A viewer with no crypto
    knowledge can name every object.
  - **A tiny story with a verb on the spoken word:** pay, skim, walk apart, fuse into a brain, slip, get stamped
    banned (`Ban`), turn into a robot. The action lands on the word that names it.
  - **Short white mono tags naming each object** (SHOPPER, SHOP, MIDDLEMAN, CORPORATION), one accent colour for
    the "system" element (orange rail = blockchain), red only for the bad actor.
  - **One chip that paraphrases his sentence** in plain words ("CAN'T TRUST CORPORATIONS"), placed above the caption
    zone.
  - **Something is always travelling** (a coin loop, a bag loop, people walking, gears turning) on top of the
    `Cutaway` camera push.
  - Avoid: vectors, angle readouts, dot grids, bar meters, abstract boxes labelled with concepts.
* **No graphic is used twice in the same video (user rule, 2026-12-04: "No motion graphics should be used more than
  once in the same video").** Not the same `type`, and not the same scene re-dressed: C06's "corporations" and
  "AI" lines first shared one market scene (the corporation morphing into a bot). The second became its own picture
  (three AI agents trading coins around a loop, each getting a red "?" on "trust"). Rhymes between lines come from
  the chip wording, not from reusing the scene. Check: `type` values in `short.json.mgs` are unique (C04 has `evo`×2 and
  `ladder`×2, so fix them on retrofit), and no two components render the same shared helper scene.
* **Bands sit centred in the frame and symmetric inside.** C08 "TWO SIDES" was reported as "offset". Its cells
  were flush against the panel's left edge (x 0, content-box width, so 0–968 of 1000), and the panel was centred on
  the safe-zone x 510 rather than the frame's 540. Fix: give cells `boxSizing: 'border-box'` with equal side margins
  (40 / 960). Per-graphic `"cx": 540` in `short.json.mgs` overrides `safe.center_x` (plan.py reads `m.get("cx")`);
  540 ± 417 still clears the 120 px right UI margin.
* **Full-frame graphics start and end ON a picture cut (user, 2026-12-04: "the jump cut that comes immediately after
  mustafa is back on screen after that graphic is unnecessary").**
  - **Cause:** `hold −0.1` ended every cutaway 3–4 frames before the next piece's cut. Across C06–C08, 8 of 13
    cutaways flashed the speaker for 0.07–0.13 s and then jump-cut; two started 1–2 frames after a cut.
  - **Fix:** `plan.py` now snaps each cutaway. It starts on a cut < 0.5 s earlier and ends on a cut < 1.0 s later, so
    the graphic hides the edit and we return on the new shot. The 4 s cap may be overrun by at most 3 frames
    (`snap_overrun_frames`); otherwise it prints `WARN cutaway … can't reach it`, and you move the window by hand.
  - **Audit after plan:** for every cutaway, the gap to the next segment boundary is 0 or ≥ 1.0 s, and so is the gap
    from the previous one. The video's own end doesn't count.
  - Re-run `mix.py` after re-planning; the whooshes follow the cutaway edges.
* **Nothing may spill outside a band panel.** C07 "TO ME" put the SOCIAL LAYER chip at x 740 with ~380 px of
  width, so it ran ~120 px past the 1000 px panel. Lay band content out as columns with known widths (`boxSizing:
  'border-box'`, centred flex containers of fixed width), all inside 40..960, and look at the band's last-beat still.
* **Moving groups never pass through each other or through scenery.** C07 fork's community walked diagonally through
  the old chain, and the back walker left first and overtook the others. Fix: the front walker leaves first
  (stagger `(n-1-k)`), the path hops in an arc (`− A·sin(πp)`) above the blocks, and the walkers start and end
  standing ON the blocks. Something dropped "onto" a chain stops just above it (C07 rulebook), and the link is drawn
  with short connector lines.
* **No beat before the window.** C08 v1 "compartmentalization" had its `share`/`own`/`all` beats in pieces said
  before the graphic started. Frame 0 showed the end state, with half the frame empty, and the bots with their keys
  overlapped the "SHARED" title. Anchor every beat to a word inside the window. After plan, `beats` in props.json
  must all be ≥ 0, unless the component handles "already happened" on purpose.
* **Check who is speaking when the camera cuts.** In C07 I kept `voice: guest` on pieces where the camera went to
  Andy. It was Andy's own voice and hypothetical ("as I said on the top"), and the user caught it. If the camera cuts
  to a host, the host is speaking unless an embedding check proves otherwise. Never hide a host's whole line under a
  cutaway.
* **No decorative numbers.** A diagram's animated value must not print as a number unless the speaker said that number
  or a source backs it. Stills review caught three invented ones: "64°" between agents and humans (C06 diverge), "28°"
  of misalignment (C06 misalign), and "72% OF THE TOKEN" when he only said "as much Celestia as possible" (C07 feds).
  Use his words or a state word instead ("DIVERGING", "ALIGNED → MISALIGNED", "MOST TOKENS" / "AS MUCH AS POSSIBLE").
  To check a number, grep the tsx for `°`, `%` and `Math.round(`.
* **Size band geometry to the band, not the frame.** Bands are 200 px tall. A vector that rotates or a seesaw that
  tilts needs its worst-case tip (length × sin(max angle) + icon height) to stay under the label (~45 px). Exit motion
  (an item "removed") has to shrink in place rather than slide out of the band. C06 misalign, C06 middlemen and C07
  whale all failed this.
* **Cutaway labels stay clear of the caption zone.** C07 module's struck "COSMOS GOVERNANCE MODULE" chip at top 1150
  sat on the captions. Put chips above the diagram, not below it. A dropped or removed element fades to 0 rather than
  0.5, so it doesn't linger at the frame edge.
* On-screen facts that are not spoken must be flagged in the report. C03 shows "DARIO AMODEI · ANTHROPIC CEO" and
  "OPENAI · CEO", though only "Dario" is said, and "REFUSALS REMOVED" explains "abliterated".

Info cards (`InfoCard.tsx`) are still available for a single verified figure, for example
"10K · BECAUSE IT'S SO EASY". They follow the same chin rule, and graphics, cards and tags must
never overlap in time. The guest name tag (`Tag`, moved down by `tag_offset_y`) sits on the guest's
first answer pieces, before the first band graphic.

## 7. Music (off by default since C01 v5; kept for shorts that ask for a bed)

* **Track analysis.** Use librosa for BPM, beats, bars (downbeats) and loudness per second. Pick a
  track with no silent intro and an even level under dense speech. C01 used SIGNAL build 08
  *Dispatch*: 147.7 BPM, ±5 ms jitter, cue 37.7 s, final hit 35.736.
* **Loop plan** (`plan.py`, `jumps` = number of splices):
  * Cue = `[o, x1) + [y1, x2) + … + [yN, hit]`.
  * Every jump goes bar to bar, lands within 0.12 s of a **picture cut**, and plays at least 6 s per
    pass.
  * The final hit falls 0.05-0.75 s after the last word, and the ring-out (1.25 s) ends the video.
  * A 70 s short on a 38 s cue needs 2 jumps.
* **Splice.** An equal-power 25 ms crossfade, where **B starts one crossfade early** so the target
  downbeat lands exactly at `at`. Otherwise every splice shortens the bed by 25 ms and the downbeats
  drift.
* **Mix** (`mix.py`):
  * Pre-gain the voice to −16 LUFS and the bed to −27.
  * Voice chain: highpass 75 Hz → gentle compressor.
  * `sidechaincompress` threshold 0.05, ratio 3. This gives about 5.6 dB of duck with the voice
    about 18 dB over the bed. Threshold 0.02 with ratio 6 ducked 16.8 dB, which was too much.
  * +5 dB bed lift after the last word, then fade the last 0.35 s.
  * Two-pass `loudnorm` I=−14, TP=−1.5, linear. The result measures about −14.0 LUFS and −1.4 to
    −1.5 dBTP.

## 7b. Sound effects: Earshot takes

User rule (2026-12-08): **every sound effect is generated offline with Earshot**, and the old two-whoosh limit is
lifted. The skill ships the takes in `assets/sfx/` (48 kHz stereo, made by `scripts/earshot_sfx.py make assets/sfx
--set shorts`): `whoosh-clean`, `whoosh-jump`, `whoosh_a`, `whoosh_b`, `swoosh_in` (whooshes) and `tick_glass`,
`click`, `pop` (accents). `sfx_manifest.json` holds each recipe (design id + seed) and SHA-256; `sfx_timing.json`
holds each take's peak time. Copy the folder into `<work>/<clip>/sfx/` and set `"timing": "sfx/sfx_timing.json"`.
The old myinstants whooshes are kept outside the skill (a dated `_sfx-replaced-2026-12-08/` folder beside the tools).

* **Where.** Set by `sfx.events`. Currently `["cutaway_in", "transition"]`: one hit on each cutaway's first frame and
  one at the transition midpoint. Never on band graphics. About 5 per short.
* **Which.** Pools list whoosh takes for `enter` / `exit` / `cut`; with 4-5 takes in the pools the variety guards
  (no repeat in a short list, at least 6 different takes when there are that many) apply again. Accents
  (`tick_glass` for a number landing, `click` for a UI moment) go only where something lands on screen, at most 2-3.
* **When.** The take's measured **peak lands one frame after** the picture event.
* **How loud.** Gains are enter 0.34, exit 0.28, cut 0.32. `mix.py` then pulls any hit down until its loudest
  100 ms sits **≥ 6 dB under the voice** in the ±0.3 s around it.
* **Proof.** `audit_audio.py` fails any planned key that is not in the manifest; `earshot_sfx.py verify <dir>`
  re-renders every take and compares SHA-256.
* The sfx track is summed before the two-pass loudnorm.
* History: C01 v4-v5 rotated 12 myinstants takes; C01 v6-C08 used two myinstants whooshes; Earshot from 2026-12-08.

## 8. Encode

```
ffmpeg -i picture.mp4 -i mix.wav -map 0:v -map 1:a -c:v h264_nvenc -preset p7 -tune hq -rc vbr -cq 17 -b:v 0
  -maxrate 25M -bufsize 50M -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709
  -color_trc bt709 -color_range tv -g 60 -bf 3 -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest OUT.mp4
```

Name the output `out/THE_ROLLUP_<Guest>_C<NN>_<Topic>_9x16[_vN].mp4`. Never overwrite a version the
user has seen; bump `_vN` instead.

## 9. QC pack (report all of it, never just "done")

1. **ffprobe:** 1080x1920, 30 fps, H.264 High, AAC 48 kHz, duration 60-90 s.
2. **EBU R128:** I ≈ −14 LUFS, TP ≤ −1 dBTP, plus the LRA.
2b. **Audio content gate** (user: "No other sound effect but the two provided whooshes should exist in the video.
   Except voices of course"). The soundtrack is the voices plus `whoosh-clean` / `whoosh-jump`, and nothing else.
   `scripts/audit_audio.py <clip_dir>` must show:
   * a bed peak of 0;
   * every planned hit in the allowed set, with correlation 1.0000 against its take;
   * zero sfx-track energy outside the hits.

   Keep no other takes in `<clip>/sfx/`, and no `<Audio>` in the Remotion source (the mux maps audio only from
   `mix.wav`).
3. **Re-transcription diff.** Whisper on the render, diffed against `words_cap`, giving word
   accuracy and drift.
   * Whisper has about −130 ms start bias on these files. Measure it on the clean `dialog.wav` too,
     and report the *difference* as render drift.
   * Typical leftover differences are ASR spelling ("price/prize", "labour", "$10 ,000"), which are
     not caption errors.
4. **Cut frames.** A frame at every cut is checked for:
   * one face, inside the crop;
   * caption ink clear of the face;
   * ink inside the safe zone.

   Judge the frame after a slide finishes; list mid-slide frames separately. Produce an annotated
   contact sheet.
5. **`overlap_scan.py`:** keep its *full* output; `tail` once hid two runs. YuNet false-fires on the microphone head
   (a small box, about 120 px, at the lower right): look at each flagged frame before acting.
   Details: YuNet on **every frame** of the render against caption ink, band graphics
   and cards. It must report **0 real overlaps**. Cutaway frames are skipped, and a hit only on a
   graphic's 3 fade frames is not counted.
   * **Settle each remaining text difference acoustically. Never guess.**
     * Transcribe the piece on its own (`asr_pieces.py`).
     * Then compute the CTC loss of each candidate wording against that piece's audio with MMS_FA
       (`torch.nn.functional.ctc_loss` on the log-softmax emissions). Lower wins; a gap over about
       4 nats is decisive. Tool: `scripts/ctc.py edl.json dialog16k.wav PIECE "candidate one" "candidate two" …`.
     * The same test checks a cut edge: score "word" against "ord" / "wor". Near-equal scores are inconclusive, so
       then check the in point against the gated speech island (an in point before the island start cannot clip
       the onset). C03's "cyber access" (in 1343.54, island 1343.57) was settled this way.
     * On C01 this found two caption errors: "for **a** bug bounty", not "our", and "gives attackers
       upper hand", with no "the".
     * It also showed that the full-file "I don't I don't" was a Whisper hallucination, not a
       stutter (247.8 vs 199.9).
6. **Side-by-side** with an approved cold-intro render, for caption style.
7. **Note to the user:**
   * the dropped clip and why;
   * the remaining clips;
   * the track and why;
   * the cut list with source timecodes;
   * anything unverified, such as a host's name or an ambiguous term. Exclude it from screen and say
     so.

## 10. Things that went wrong (don't repeat)

* **Claims and timestamps.**
  * Trusting SRT or doc timestamps: they were off by seconds.
  * Showing a claim the transcript can't back. "$6 B Binance, largest theft" was excluded, and so
    was "PHP vulnerability" (probably a mis-hearing).
* **Graphics.**
  * Cards only, presented as "motion graphics": rejected.
  * Hand-drawn SVG icons: rejected. Use Lucide.
  * Band graphics at 240 px over a busy shirt without a backing panel: illegible.
  * A tag sitting over the head: move it with `tag_offset_y`.
* **Captions.**
  * Three-row caption pages colliding with cards: measure the rows.
  * Captions at 110 px: too big.
* **Picture.** `from-bottom` slides: faces cross the captions. Use stingers (§4).
* **Music.**
  * A single-splice music plan for a short longer than the cue: no solution. Use `jumps: 2`.
  * Positive `hold` on graphics and cards: they overlap the next one.
* **Venvs.** The kit venv lacks soundfile and PIL; the local venv lacks cv2 and faster-whisper.
  Choose per tool (§1).

## Files

* `scripts/`: every Python tool above. Read each one's docstring for usage.
* `remotion/`:
  * `src/Short.tsx`, `src/InfoCard.tsx`, `src/MotionGraphics.tsx`, `src/Root.tsx`, `src/index.ts`
  * `tools/stills.mjs`
  * `package.json`, `remotion.config.ts`
  * Run `npm i` (remotion 4.0.548, @remotion/transitions, lucide-react).
  * Copy `src/coldintro/` and `public/fonts/` from `rollup-cold-intro-remotion`.
* `examples/short.json` and `examples/edl_spec.json`: the C01 config and EDL, a complete worked
  example.
