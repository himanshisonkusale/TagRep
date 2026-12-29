// The six moves. All quiet, no equipment, a small room is enough.
// base = reps in a "full" set. camera = the camera can count it.
export const MOVES = [
  { id: 'arms', name: 'Arm raises', base: 10, camera: true, cue: 'Lift both arms overhead, then lower.' },
  { id: 'sit', name: 'Chair stands', base: 8, camera: true, cue: 'Sit on a steady chair, stand tall, sit again.' },
  { id: 'wall', name: 'Wall push-ups', base: 10, camera: false, cue: 'Hands on the wall, bend your arms, push back.' },
  { id: 'march', name: 'Quiet march', base: 20, camera: false, cue: 'Lift one knee, then the other. Soft feet.' },
  { id: 'calf', name: 'Calf raises', base: 12, camera: false, cue: 'Rise onto your toes, hold, come down.' },
  { id: 'roll', name: 'Shoulder rolls', base: 10, camera: false, cue: 'Big slow circles with your shoulders.' },
]

export const moveById = (id) => MOVES.find((m) => m.id === id)
