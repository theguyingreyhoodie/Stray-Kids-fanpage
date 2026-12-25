// Cuts a group out of a photo for the "Pick your bias" section. Needs a Mac: macOS itself finds the people.
//
//   swiftc -O tools/cut-out.swift -o /tmp/cut-out
//   /tmp/cut-out photo.jpg out-folder lee-know han i-n …          (everyone's id, from left to right)
//   /tmp/cut-out photo.jpg out-folder @groups/stray-kids/crew.txt    (the same, and more, from a file)
//
// It writes crew.png, the group without its background, and crew.json, the outline of every member. Nobody is
// retouched: apart from a rim three pixels wide, where the old background shines onto hair and shoulders, every pixel
// of a person is the one in the photo. Three things can be added, all in pixels of the photo:
//
//   bottom=1350         leaves out everything below that line
//   wall=x,y,x,y,…      the corners of a piece of background that macOS took for a person
//   han=x,y,x,y,…       the corners of a piece of the group that belongs to Han and went to a neighbour
import AppKit
import Vision

// A file holds the same words as the command line. Lines that start with # are notes.
let args = CommandLine.arguments.dropFirst().flatMap { a -> [String] in
  guard a.hasPrefix("@") else { return [a] }
  guard let text = try? String(contentsOfFile: String(a.dropFirst()), encoding: .utf8) else { print("cannot read \(a.dropFirst())"); exit(1) }
  return text.split(separator: "\n").filter { !$0.hasPrefix("#") }.flatMap { $0.split(whereSeparator: \.isWhitespace).map(String.init) }
}
let ids = args.dropFirst(2).filter { !$0.contains("=") }
let extra = args.dropFirst(2).filter { $0.contains("=") }.map { a -> (name: String, n: [Double]) in let p = a.split(separator: "=", maxSplits: 1); return (String(p[0]), p.count < 2 ? [] : p[1].split(separator: ",").compactMap { Double($0) }) }
guard args.count > 2, !ids.isEmpty, let data = try? Data(contentsOf: URL(fileURLWithPath: args[0])), let photo = NSBitmapImageRep(data: data)?.cgImage else {
  print("usage: cut-out photo.jpg out-folder id id id …   (ids from left to right), or @file"); exit(1)
}
for e in extra where e.name == "bottom" ? e.n.count != 1 : !(ids + ["wall"]).contains(e.name) || e.n.count < 6 || e.n.count % 2 == 1 { print("cannot use \(e.name)=…"); exit(1) }
let W = photo.width, H = photo.height, N = W * H, sRGB = CGColorSpace(name: CGColorSpace.sRGB)!
let size = Double(W) / 1740, big = Float(size)                               // every distance below was tuned on a photo 1740 pixels wide
let bottom = min(H, extra.first { $0.name == "bottom" }.map { Int($0.n[0]) } ?? H)
func area(_ name: String, _ each: (Int) -> Void) {                            // every pixel inside the corners given for `name`
  for e in extra where e.name == name { let c = stride(from: 0, to: e.n.count - 1, by: 2).map { (e.n[$0], e.n[$0 + 1]) }
    for y in max(0, Int(c.map(\.1).min()!))...min(H - 1, Int(c.map(\.1).max()!)) { for x in max(0, Int(c.map(\.0).min()!))...min(W - 1, Int(c.map(\.0).max()!)) {
      let px = Double(x) + 0.5, py = Double(y) + 0.5; var hit = false
      for i in c.indices { let a = c[i], b = c[(i + 1) % c.count]; if (a.1 > py) != (b.1 > py), px < (b.0 - a.0) * (py - a.1) / (b.1 - a.1) + a.0 { hit.toggle() } }
      if hit { each(y * W + x) }
    } }
  }
}

struct Map { var w: Int, h: Int, v: [Float]
  func at(_ x: Double, _ y: Double) -> Float {                              // bilinear, in this map's own pixels
    let x = max(0, min(Double(w) - 1.001, x)), y = max(0, min(Double(h) - 1.001, y)), i = Int(x), j = Int(y), k = j * w + i
    let fx = Float(x - Double(i)), fy = Float(y - Double(j))
    return (v[k] * (1 - fx) + v[k + 1] * fx) * (1 - fy) + (v[k + w] * (1 - fx) + v[k + w + 1] * fx) * fy
  }
}
func read(_ b: CVPixelBuffer) -> Map {
  CVPixelBufferLockBaseAddress(b, .readOnly); defer { CVPixelBufferUnlockBaseAddress(b, .readOnly) }
  let w = CVPixelBufferGetWidth(b), h = CVPixelBufferGetHeight(b), row = CVPixelBufferGetBytesPerRow(b), p = CVPixelBufferGetBaseAddress(b)!
  var v = [Float](repeating: 0, count: w * h)
  for y in 0..<h { let line = p.advanced(by: y * row).assumingMemoryBound(to: Float.self); for x in 0..<w { v[y * w + x] = line[x] } }
  return Map(w: w, h: h, v: v)
}
func blur(_ v: [Float], _ s: Float) -> [Float] {
  let r = Int(ceil(s * 2.6)), g = (-r...r).map { exp(-Float($0 * $0) / (2 * s * s)) }, sum = g.reduce(0, +)
  var a = [Float](repeating: 0, count: N), b = a
  for y in 0..<H { for x in 0..<W { var t: Float = 0; for i in -r...r { t += v[y * W + max(0, min(W - 1, x + i))] * g[i + r] }; a[y * W + x] = t / sum } }
  for y in 0..<H { for x in 0..<W { var t: Float = 0; for i in -r...r { t += a[max(0, min(H - 1, y + i)) * W + x] * g[i + r] }; b[y * W + x] = t / sum } }
  return b
}
// How far each pixel is from the nearest one that `is` says yes to, up to `far`, and which one that was.
func reach(_ far: Float, _ is_: (Int) -> Bool) -> (d: [Float], from: [Int32]) {
  var d = [Float](repeating: .infinity, count: N), from = [Int32](repeating: -1, count: N)
  for k in 0..<N where is_(k) { d[k] = 0; from[k] = Int32(k) }
  func ask(_ k: Int, _ x: Int, _ y: Int, _ j: Int) { let f = Int(from[j]); if f < 0 { return }; let dx = Float(x - f % W), dy = Float(y - f / W), e = (dx * dx + dy * dy).squareRoot(); if e < d[k], e <= far { d[k] = e; from[k] = Int32(f) } }
  for _ in 0..<2 {
    for y in 0..<H { for x in 0..<W { let k = y * W + x; if x > 0 { ask(k, x, y, k - 1) }; if y > 0 { ask(k, x, y, k - W); if x > 0 { ask(k, x, y, k - W - 1) }; if x < W - 1 { ask(k, x, y, k - W + 1) } } } }
    for y in stride(from: H - 1, through: 0, by: -1) { for x in stride(from: W - 1, through: 0, by: -1) { let k = y * W + x; if x < W - 1 { ask(k, x, y, k + 1) }; if y < H - 1 { ask(k, x, y, k + W); if x < W - 1 { ask(k, x, y, k + W + 1) }; if x > 0 { ask(k, x, y, k + W - 1) } } } }
  }
  return (d, from)
}
func patches(_ is_: (Int) -> Bool) -> [[Int]] {                              // connected areas
  var seen = [Bool](repeating: false, count: N), out: [[Int]] = []
  for s in 0..<N where !seen[s] && is_(s) {
    var stack = [s], area: [Int] = []; seen[s] = true
    while let k = stack.popLast() { area.append(k); let x = k % W
      for j in [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k - W, k + W] where j >= 0 && j < N && !seen[j] && is_(j) { seen[j] = true; stack.append(j) } }
    out.append(area)
  }
  return out
}

// 1. The faces, from left to right.
let faces = VNDetectFaceRectanglesRequest()
try! VNImageRequestHandler(cgImage: photo).perform([faces])
let found = (faces.results ?? []).map { $0.boundingBox }, biggest = found.map(\.height).max() ?? 0
let heads = found.filter { $0.height > biggest * 0.45 }.sorted { $0.midX < $1.midX }.map { (x: Double($0.midX) * Double(W), y: (1 - Double($0.midY)) * Double(H)) }
guard heads.count == ids.count else { print("\(ids.count) names, but \(heads.count) faces: \(heads.map { "\(Int($0.x)),\(Int($0.y))" })"); exit(1) }

// 2. A fine matte of everyone, in overlapping windows so that hair keeps its detail.
var matte = [Float](repeating: 0, count: N), weight = matte
let wide = max(W / 3, min(W, 480)), step = wide / 2
for x0 in Array(stride(from: 0, to: max(1, W - wide), by: step)) + [W - wide] {
  let r = VNGeneratePersonSegmentationRequest(); r.qualityLevel = .accurate; r.outputPixelFormat = kCVPixelFormatType_OneComponent32Float
  try! VNImageRequestHandler(cgImage: photo.cropping(to: CGRect(x: x0, y: 0, width: wide, height: H))!).perform([r])
  let m = read(r.results!.first!.pixelBuffer), sx = Double(m.w) / Double(wide), sy = Double(m.h) / Double(H)
  for y in 0..<H { for x in 0..<wide {
    let edge = min(x0 == 0 ? wide : x, x0 + wide == W ? wide : wide - 1 - x), g = Float(min(edge, wide / 2) + 1)
    matte[y * W + x0 + x] += g * m.at((Double(x) + 0.5) * sx - 0.5, (Double(y) + 0.5) * sy - 0.5); weight[y * W + x0 + x] += g
  } }
}
for k in 0..<N { matte[k] /= weight[k] }
let line: Float = 0.62                                                       // where a person ends
area("wall") { matte[$0] = 0 }
var inside = matte.map { $0 > line }
for p in patches({ inside[$0] }) where p.count < N / 200 { for k in p { inside[k] = false; matte[k] = 0 } }     // specks
for p in patches({ !inside[$0] }) where p.count < N / 500 { for k in p { inside[k] = true; matte[k] = 1 } }     // a sliver of wall between two people stays

// 3. Who is who. macOS separates four people at most, so it looks at three neighbours at a time.
var owner = [Int8](repeating: -1, count: N), best = [Float](repeating: 0.02, count: N)
for (n, head) in heads.enumerated() {
  let m = Int(70 * size), l = n > 0 ? max(0, Int(heads[n - 1].x) - m) : 0, r = n < heads.count - 1 ? min(W, Int(heads[n + 1].x) + m) : W
  let q = VNGeneratePersonInstanceMaskRequest(), h = VNImageRequestHandler(cgImage: photo.cropping(to: CGRect(x: l, y: 0, width: r - l, height: H))!)
  try! h.perform([q])
  guard let o = q.results?.first else { print("nobody found at \(ids[n])"); exit(1) }
  let masks = o.allInstances.map { read(try! o.generateScaledMaskForImage(forInstances: IndexSet(integer: $0), from: h)) }
  let mine = masks.max { $0.at(head.x - Double(l), head.y) < $1.at(head.x - Double(l), head.y) }!
  var v = [Float](repeating: 0, count: N)
  for y in 0..<H { for x in l..<r { v[y * W + x] = mine.at(Double(x - l), Double(y)) } }
  v = blur(v, 1.6 * big)
  for k in 0..<N where v[k] > best[k] { best[k] = v[k]; owner[k] = Int8(n) }
}
for (n, id) in ids.enumerated() { area(id) { owner[$0] = Int8(n) } }
for n in 0..<ids.count {                                                     // small islands go to whoever surrounds them
  let mine = patches { inside[$0] && owner[$0] == n }.sorted { $0.count > $1.count }
  for p in mine.dropFirst() where p.count < mine[0].count / 25 { for k in p { owner[k] = -1 } }
}
let near = reach(400 * big) { inside[$0] && owner[$0] >= 0 }
for k in 0..<N where near.from[k] >= 0 { owner[k] = owner[Int(near.from[k])] }

// 4. The picture: a clean edge, and a rim that takes its colour from just inside the person.
var rgba = [UInt8](repeating: 0, count: N * 4)
CGContext(data: &rgba, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W * 4, space: sRGB, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!.draw(photo, in: CGRect(x: 0, y: 0, width: W, height: H))
let field = Map(w: W, h: H, v: blur(matte, 0.7 * big)), depth = reach(12) { !inside[$0] }
var alpha = [Float](repeating: 0, count: N)
for y in 0..<H { for x in 0..<W { let k = y * W + x
  if inside[k] && depth.d[k] > 3 { alpha[k] = 1; continue }
  var t: Float = 0; for j in 0..<4 { for i in 0..<4 where field.at(Double(x) + Double(i) / 4 - 0.375, Double(y) + Double(j) / 4 - 0.375) > line + 0.08 { t += 1 } }
  alpha[k] = t / 16
} }
let soft = blur(alpha, 0.55); for k in 0..<N where !(inside[k] && depth.d[k] > 3) { alpha[k] = soft[k] }
let solid = reach(16) { inside[$0] && depth.d[$0] > 3 }, was = rgba
var rim = 0
for k in 0..<N where solid.d[k] > 0 { let f = Int(solid.from[k]); for c in 0..<3 { rgba[k * 4 + c] = f < 0 ? 0 : was[f * 4 + c] }; if inside[k] { rim += 1 } }
for k in 0..<N { rgba[k * 4 + 3] = UInt8(alpha[k] * 255 + 0.5) }

// 5. The outlines: a hair wider than the person, so that neighbours overlap and no gap shows between them.
func outline(_ n: Int) -> [[(Double, Double)]] {
  let d = reach(6 * big) { inside[$0] && owner[$0] == n }
  var f = Map(w: W, h: H, v: blur((0..<N).map { k in d.d[k] <= (inside[k] ? 1 : 2) * big ? 1 : 0 }, 1.6 * big))
  for x in 0..<W { f.v[x] = 0; f.v[N - 1 - x] = 0 }; for y in 0..<H { f.v[y * W] = 0; f.v[y * W + W - 1] = 0 }     // people who run off the photo close along its edge
  var next: [Int: Int] = [:], spot: [Int: (Double, Double)] = [:]            // marching squares: edge crossings, joined up
  func cross(_ x: Int, _ y: Int, _ down: Bool) -> Int {
    let id = (y * W + x) * 2 + (down ? 1 : 0), a = f.v[y * W + x], b = down ? f.v[(y + 1) * W + x] : f.v[y * W + x + 1], t = Double((0.5 - a) / (b - a))
    spot[id] = down ? (Double(x) + 0.5, Double(y) + t + 0.5) : (Double(x) + t + 0.5, Double(y) + 0.5); return id
  }
  for y in 0..<H - 1 { for x in 0..<W - 1 {
    let a = f.v[y * W + x] > 0.5, b = f.v[y * W + x + 1] > 0.5, c = f.v[(y + 1) * W + x + 1] > 0.5, e = f.v[(y + 1) * W + x] > 0.5
    if a == b && b == c && c == e { continue }
    let top = { cross(x, y, false) }, right = { cross(x + 1, y, true) }, low = { cross(x, y + 1, false) }, left = { cross(x, y, true) }
    switch (a, b, c, e) {                                                    // the person is always on the right-hand side
    case (true, false, false, false): next[top()] = left()
    case (false, true, false, false): next[right()] = top()
    case (false, false, true, false): next[low()] = right()
    case (false, false, false, true): next[left()] = low()
    case (true, true, false, false): next[right()] = left()
    case (false, true, true, false): next[low()] = top()
    case (false, false, true, true): next[left()] = right()
    case (true, false, false, true): next[top()] = low()
    case (false, true, true, true): next[left()] = top()
    case (true, false, true, true): next[top()] = right()
    case (true, true, false, true): next[right()] = low()
    case (true, true, true, false): next[low()] = left()
    case (true, false, true, false): next[top()] = left(); next[low()] = right()
    default: next[right()] = top(); next[left()] = low()
    }
  } }
  var rings: [[(Double, Double)]] = []
  while let start = next.keys.min() {                                        // not just any: the same photo gives the same file
    var ring: [(Double, Double)] = [], k = start
    while let to = next.removeValue(forKey: k) { ring.append(spot[k]!); k = to }
    rings.append(ring)
  }
  return rings
}
// Drops every point that is hardly off the line without it.
func simple(_ p: [(Double, Double)]) -> [(Double, Double)] {
  var keep = [Bool](repeating: false, count: p.count); keep[0] = true; keep[p.count - 1] = true
  var todo = [(0, p.count - 1)]
  while let (a, b) = todo.popLast() { if b - a < 2 { continue }
    let (ax, ay) = p[a], dx = p[b].0 - ax, dy = p[b].1 - ay, len = max(1e-9, (dx * dx + dy * dy).squareRoot())
    var far = 0.0, at = a
    for i in a + 1..<b { let x = p[i].0 - ax, y = p[i].1 - ay, e = len < 1e-6 ? (x * x + y * y).squareRoot() : abs(dx * y - dy * x) / len; if e > far { far = e; at = i } }
    if far > 0.25 * size { keep[at] = true; todo.append((a, at)); todo.append((at, b)) }
  }
  return p.indices.filter { keep[$0] }.map { p[$0] }
}
let firstRow = (0..<N).first { alpha[$0] > 0.5 }! / W, y0 = max(0, firstRow - Int(14 * size)), h = bottom - y0
var people: [String] = []
for (n, id) in ids.enumerated() {
  let area = { (r: [(Double, Double)]) -> Double in var s = 0.0; for i in r.indices { let j = (i + 1) % r.count; s += r[i].0 * r[j].1 - r[j].0 * r[i].1 }; return abs(s) / 2 }
  // Nothing below the cut is needed, so the points down there move up to just under it.
  let rings = outline(n).map { ring in ring.map { ($0.0, min($0.1 - Double(y0), Double(h) + 12 * size)) } }.filter { r in area(r) > 120 * size * size && r.contains { $0.1 < Double(h) } }.sorted { area($0) > area($1) }
  let shape = rings.map { ring -> [(x: Double, y: Double)] in
    let half = ring.count / 2, r = simple(Array(ring[0...half])).dropLast() + simple(Array(ring[half...]))
    return r.map { (x: ($0.0 * 10).rounded() / 10, y: ($0.1 * 10).rounded() / 10) }
  }
  let text = shape.map { r in "[" + r.map { "\($0.x),\($0.y)".replacingOccurrences(of: ".0,", with: ",").replacingOccurrences(of: #"\.0$"#, with: "", options: .regularExpression) }.joined(separator: ",") + "]" }
  people.append("    \"\(id)\": { \"head\": [\(Int(heads[n].x)), \(Int(heads[n].y) - y0)], \"shape\": [\(text.joined(separator: ", "))] }")
  print("\(id): \(shape.map(\.count)) points")
}
let out = URL(fileURLWithPath: args[1])
let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: W, pixelsHigh: h, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bitmapFormat: .alphaNonpremultiplied, bytesPerRow: W * 4, bitsPerPixel: 32)!
rgba.withUnsafeBytes { rep.bitmapData!.update(from: $0.baseAddress!.assumingMemoryBound(to: UInt8.self) + y0 * W * 4, count: W * h * 4) }
try! rep.representation(using: .png, properties: [:])!.write(to: out.appendingPathComponent("crew.png"))
try! "{\n  \"w\": \(W), \"h\": \(h),\n  \"people\": {\n\(people.joined(separator: ",\n"))\n  }\n}\n".write(to: out.appendingPathComponent("crew.json"), atomically: true, encoding: .utf8)
print("\(W) x \(h), cut from line \(y0) down; \(rim) rim pixels recoloured of \(inside.filter { $0 }.count) in the group")
