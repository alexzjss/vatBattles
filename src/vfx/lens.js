// The air does not bend: the author asked for no distortion at all, it left the fighters wavy. The calls stay where they are and do nothing.
export class Lenses {
  add(p) { return { p: p.clone() }; } // some callers keep moving the point
  shock() {}
  update() {}
  clear() {}
}
