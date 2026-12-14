# StudyRoom Pro — Virtual Campus Preview

A separate experimental build of StudyRoom Pro. The original root-level app is preserved while this branch develops a stylized 3D human campus environment.

## Run locally

    cd virtual-campus
    npm install
    npm run dev

## Implemented prototype features

- Seven procedural 3D spaces: Main Lobby, Main Library, Solo Study Rooms, Group Study, Discussion Room, Presentation Room, and Campus Café
- Human student avatars with idle and walking animation; move with WASD / arrow keys
- Approach a seat or study spot and press E to sit; press E again to stand
- Drag-to-look camera controls and reset-view action
- Day, sunset, and night lighting; clear and rain settings
- Browser-generated ambient noise toggle (rain / room tone; no external audio files)
- Café menu with complimentary drinks/snacks and a simple carried-item state
- Focus timer with Pomodoro, 50-minute, and stopwatch modes
- Completed focus sessions saved locally with daily / weekly totals and recent history

## Prototype notes

This is an early procedural 3D prototype, not a finished game. Seating is a simple avatar pose rather than detailed skeletal animation; café orders are local UI interactions rather than networked inventory; ambience is generated in-browser and intentionally subtle. Session history is stored in this browser on this device. Test locally before presenting it as complete.


## Visual upgrade in progress

The current character pass uses articulated procedural 3D characters with facial details, clothing, separate arm and leg joints, and idle, walking, and seated pose animation. Room architecture now includes additional trim, wall lighting, and more detailed desk props.

This is an intermediate visual pass, not the final character-art pipeline. The next quality step is to replace the procedural people with licensed, textured rigged GLB characters and authored animation clips, then refine the campus materials, lighting, and environmental effects. Browser/device visual QA is still required.
