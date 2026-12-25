# Teste na Godot: monta o pedaço do mundo que saiu do jogo (data/pack.*), toca o trajeto e mede.
# Teclas: F1 esconde o medidor · espaço pausa · setas avançam e voltam · Esc sai
extends Node3D

var P: Dictionary
var B: PackedByteArray
var mats := {}       # id do jogo -> ShaderMaterial
var tex := {}
var hero_mats: Array[ShaderMaterial] = []
var cloth := []      # [{mat: [..], slot}]
var rigid := []      # [{node, slot}]
var cam: Camera3D
var label: Label
var t := 0.0
var paused := false
var times := {}      # trecho -> PackedFloat32Array em ms
var warm := 1.0
var done := false
var load_ms := 0
var shots: Array = []
var out_dir := ""

func f32(r) -> PackedFloat32Array: return B.slice(int(r[0]), int(r[0]) + int(r[1])).to_float32_array()
func i32(r) -> PackedInt32Array: return B.slice(int(r[0]), int(r[0]) + int(r[1])).to_int32_array()
func v3(r) -> PackedVector3Array: return B.slice(int(r[0]), int(r[0]) + int(r[1])).to_vector3_array()
func v2(r) -> PackedVector2Array: return B.slice(int(r[0]), int(r[0]) + int(r[1])).to_vector2_array()
func xform(m: Array) -> Transform3D:
	return Transform3D(Vector3(m[0], m[1], m[2]), Vector3(m[4], m[5], m[6]), Vector3(m[8], m[9], m[10]), Vector3(m[12], m[13], m[14]))

func _ready() -> void:
	var start := Time.get_ticks_msec()
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--shot="): shots = Array(a.substr(7).split(",")).map(func(s): return int(s))
		if a.begins_with("--out="): out_dir = a.substr(6)
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	P = JSON.parse_string(FileAccess.get_file_as_string("res://data/pack.json"))
	B = FileAccess.get_file_as_bytes("res://data/pack.bin.gz").decompress(int(P.size), FileAccess.COMPRESSION_GZIP)
	load_textures()
	build()
	sun()
	cam = Camera3D.new(); cam.fov = 45; cam.near = 0.22; cam.far = 1500; add_child(cam); cam.make_current()
	ink_pass()
	var layer := CanvasLayer.new(); add_child(layer)
	label = Label.new(); label.position = Vector2(16, 12); label.add_theme_font_size_override("font_size", 18)
	label.add_theme_color_override("font_outline_color", Color.BLACK); label.add_theme_constant_override("outline_size", 6)
	layer.add_child(label)
	if shots: label.visible = false
	RenderingServer.viewport_set_measure_render_time(get_viewport().get_viewport_rid(), true)
	load_ms = Time.get_ticks_msec() - start

func load_textures() -> void:
	for id in P.tex:
		var d: Dictionary = P.tex[id]
		if d.has("file"):
			var im := Image.load_from_file(ProjectSettings.globalize_path("res://data/" + d.file))
			if d.flip: im.flip_y()
			im.generate_mipmaps()
			tex[id] = ImageTexture.create_from_image(im)
		elif d.has("data"):
			var bytes := B.slice(int(d.data[0]), int(d.data[0]) + int(d.data[1]))
			var w := int(d.raw[0]); var h := int(d.raw[1])
			var fmt := Image.FORMAT_RGBA8
			if d.type == "Float32Array": fmt = [Image.FORMAT_RF, Image.FORMAT_RGF, Image.FORMAT_RGBF, Image.FORMAT_RGBAF][int(d.channels) - 1]
			elif int(d.channels) == 1: fmt = Image.FORMAT_R8
			tex[id] = ImageTexture.create_from_image(Image.create_from_data(w, h, false, fmt, bytes))
		elif d.has("stack"):
			var layers: Array[Image] = []
			var suffix := "" if d.srgb else "_n"
			for s in P.sheets:
				var im := Image.load_from_file(ProjectSettings.globalize_path("res://data/stack/" + s + suffix + ".webp"))
				var side := 1024 if d.srgb else 512
				im.convert(Image.FORMAT_RGBA8); im.resize(side, side); im.flip_y(); im.generate_mipmaps()
				layers.append(im)
			var a := Texture2DArray.new(); a.create_from_images(layers); tex[id] = a

## converte o valor guardado no tipo que o sombreador espera
func value(v, type: int):
	if v is Dictionary:
		if v.has("tex"): return tex.get(v.tex)
		if v.has("m4"):
			var m: Array = v.m4
			return Projection(Vector4(m[0], m[1], m[2], m[3]), Vector4(m[4], m[5], m[6], m[7]), Vector4(m[8], m[9], m[10], m[11]), Vector4(m[12], m[13], m[14], m[15]))
		return null
	match type:
		TYPE_INT: return int(v)
		TYPE_BOOL: return bool(v)
		TYPE_FLOAT: return float(v)
		TYPE_VECTOR2: return Vector2(v[0], v[1])
		TYPE_VECTOR3: return Vector3(v[0], v[1], v[2])
		TYPE_VECTOR4: return Vector4(v[0], v[1], v[2], v[3])
		TYPE_PACKED_VECTOR3_ARRAY: return PackedVector3Array(v.map(func(a): return Vector3(a[0], a[1], a[2])))
		TYPE_PACKED_VECTOR4_ARRAY: return PackedVector4Array(v.map(func(a): return Vector4(a[0], a[1], a[2], a[3])))
		TYPE_ARRAY: return v.map(func(a): return Vector3(a[0], a[1], a[2]) if a.size() == 3 else Vector4(a[0], a[1], a[2], a[3]))
	return v

func material(id: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/%s.gdshader" % id)
	var U: Dictionary = P.mats[id].uniforms
	for u in m.shader.get_shader_uniform_list():
		if U.has(u.name) and U[u.name] != null:
			var x = value(U[u.name], u.type)
			if x != null: m.set_shader_parameter(u.name, x)
	return m

func arrays(g: Dictionary) -> Array:
	var a := []; a.resize(Mesh.ARRAY_MAX)
	var n := int(g.n)
	a[Mesh.ARRAY_VERTEX] = v3(g.pos)
	if g.has("nrm"): a[Mesh.ARRAY_NORMAL] = v3(g.nrm)
	for i in 4:
		if g.has("c%d" % i): a[Mesh.ARRAY_CUSTOM0 + i] = f32(g["c%d" % i])
	if g.has("uv"): a[Mesh.ARRAY_TEX_UV] = v2(g.uv)
	if g.has("uv2"): a[Mesh.ARRAY_TEX_UV2] = v2(g.uv2)
	if g.has("col"):
		var w := f32(g.col); var c := PackedColorArray(); c.resize(n)
		for i in n: c[i] = Color(w[i * 4], w[i * 4 + 1], w[i * 4 + 2], w[i * 4 + 3])
		a[Mesh.ARRAY_COLOR] = c
	a[Mesh.ARRAY_INDEX] = i32(g.idx)
	return a

var meshes := {}
func mesh_of(gid: String) -> ArrayMesh:
	if not meshes.has(gid):
		var g: Dictionary = P.geos[gid]
		var flags := 0
		for i in 4:
			if g.has("c%d" % i): flags |= Mesh.ARRAY_CUSTOM_RGBA_FLOAT << (Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT + i * Mesh.ARRAY_FORMAT_CUSTOM_BITS)
		var am := ArrayMesh.new()
		am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays(g), [], {}, flags)
		meshes[gid] = am
	return meshes[gid]

const HUGE := AABB(Vector3(-2000, -500, -2000), Vector3(4000, 1500, 4000))

func build() -> void:
	for d in P.meshes:
		var key: String = d.mat
		var g: Dictionary = P.geos[d.geo]
		if not mats.has(key): mats[key] = material(key)
		var mat: ShaderMaterial = mats[key]
		var node: GeometryInstance3D
		if d.has("xf") or g.has("r"):
			var mm := MultiMesh.new()
			mm.transform_format = MultiMesh.TRANSFORM_3D
			mm.use_custom_data = g.has("r")
			mm.mesh = mesh_of(d.geo)
			if g.has("r"):
				var r := f32(g.r); var n := r.size() / 4
				mm.instance_count = n
				for i in n:
					mm.set_instance_transform(i, Transform3D.IDENTITY)
					mm.set_instance_custom_data(i, Color(r[i * 4], r[i * 4 + 1], r[i * 4 + 2], r[i * 4 + 3]))
			else:
				mm.instance_count = int(d.count)
				mm.buffer = f32(d.xf)
			var mi := MultiMeshInstance3D.new(); mi.multimesh = mm; node = mi
			if g.has("r"): node.transform = xform(d.m)
		else:
			var mi := MeshInstance3D.new(); mi.mesh = mesh_of(d.geo); node = mi
			node.transform = xform(d.m)
		node.material_override = mat
		var sh: String = mat.shader.code
		var casts: bool = not sh.contains("unshaded") or d.kind == "static" and sh.contains("#define WILD")
		if sh.contains("unshaded"): casts = false
		node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_DOUBLE_SIDED if casts else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		if d.has("xf"): mat.set_shader_parameter("uInst", 1.0)
		if g.has("r") or d.kind == "skin" or d.kind == "cloth" or sh.contains("POSITION="): node.custom_aabb = HUGE
		if d.kind == "skin": hero_mats.append(mat)
		if d.kind == "rigid": rigid.append({node = node, slot = int(d.slot)}); hero_mats.append(mat)
		if d.kind == "cloth":
			var c: Dictionary = P.cloth[int(d.slot)]
			var own := material(key); node.material_override = own
			own.set_shader_parameter("uAnimP", half_tex(c.p, int(c.n), int(c.rows)))
			own.set_shader_parameter("uAnimN", half_tex(c.nr, int(c.n), int(c.rows)))
			cloth.append({mat = own, rows = int(c.rows)}); hero_mats.append(own)
		add_child(node)

func half_tex(r, w: int, h: int) -> ImageTexture:
	var bytes := B.slice(int(r[0]), int(r[0]) + int(r[1]))
	return ImageTexture.create_from_image(Image.create_from_data(w, h, false, Image.FORMAT_RGBH, bytes))

func sun() -> void:
	var s := DirectionalLight3D.new()
	var d := Vector3(-.62, .66, .42)
	for id in P.mats:
		var u: Dictionary = P.mats[id].uniforms
		if u.has("uSunDir"): d = Vector3(u.uSunDir[0], u.uSunDir[1], u.uSunDir[2]); break
	add_child(s)
	s.look_at_from_position(Vector3.ZERO, -d.normalized(), Vector3.UP)
	s.shadow_enabled = true
	s.directional_shadow_max_distance = 90
	s.shadow_bias = 0.03
	s.shadow_normal_bias = 1.2

## o nanquim das dobras e silhuetas, pela profundidade (como em post.js)
func ink_pass() -> void:
	var q := MeshInstance3D.new(); var m := QuadMesh.new(); m.size = Vector2(2, 2); q.mesh = m
	var mat := ShaderMaterial.new(); mat.shader = load("res://scripts/ink.gdshader"); q.material_override = mat
	q.custom_aabb = HUGE; q.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(q)

func apply(n: int) -> Dictionary:
	var f: Dictionary = P.frames[n]
	var w := f32(f.bones)
	var bones := []
	for i in int(P.bones):
		var k := i * 16
		bones.append(Projection(Vector4(w[k], w[k + 1], w[k + 2], w[k + 3]), Vector4(w[k + 4], w[k + 5], w[k + 6], w[k + 7]), Vector4(w[k + 8], w[k + 9], w[k + 10], w[k + 11]), Vector4(w[k + 12], w[k + 13], w[k + 14], w[k + 15])))
	for m in hero_mats:
		m.set_shader_parameter("bones", bones)
		for u in f.u:
			var v = f.u[u]
			if v is Array: v = Vector4(v[0], v[1], v[2], v[3]) if v.size() == 4 else Vector3(v[0], v[1], v[2])
			m.set_shader_parameter(u, v)
	for r in rigid: r.node.transform = xform(f.rigid[r.slot])
	for c in cloth: c.mat.set_shader_parameter("uRow", float(mini(n / 2, c.rows - 1)))
	cam.look_at_from_position(Vector3(f.from[0], f.from[1], f.from[2]), Vector3(f.to[0], f.to[1], f.to[2]))
	var time := n / float(P.fps)
	for m in mats.values(): m.set_shader_parameter("uTime", time)
	return f

var shot_wait := 0
func _process(delta: float) -> void:
	var total: int = P.frames.size()
	if shots:
		var n: int = shots[0]
		apply(n); shot_wait += 1
		if shot_wait > 3:
			get_viewport().get_texture().get_image().save_png("%s/godot_%03d.png" % [out_dir, n])
			shots.pop_front(); shot_wait = 0
			if not shots: get_tree().quit()
		return
	if not paused: t += minf(delta, 0.1)
	var n := int(t * P.fps) % total
	var f := apply(n)
	if warm > 0: warm -= delta; t = 0; return
	if not done:
		if not times.has(f.name): times[f.name] = PackedFloat32Array()
		times[f.name].append(delta * 1000.0)
		if t * P.fps >= total: done = true; report()
	var vp := get_viewport().get_viewport_rid()
	label.text = "%d quadros/s  ·  GPU %.1f ms  ·  %d chamadas  ·  %.1f mi triângulos  ·  %d MB vídeo\n%s" % [
		Engine.get_frames_per_second(), RenderingServer.viewport_get_measured_render_time_gpu(vp),
		RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME),
		RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME) / 1e6,
		RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1048576,
		summary if done else "medindo a primeira volta (15 s)..."]

var summary := ""
func report() -> void:
	var lines := ["Godot %s · %s · %dx%d" % [Engine.get_version_info().string, RenderingServer.get_video_adapter_name(), get_viewport().size.x, get_viewport().size.y], "carregou em %d ms" % load_ms]
	var all := PackedFloat32Array()
	for name in times:
		all.append_array(times[name]); lines.append(stats(name, times[name]))
	lines.append(stats("tudo", all))
	summary = "\n".join(lines)
	var path := ProjectSettings.globalize_path("res://resultado-godot.txt") if OS.has_feature("editor") else OS.get_executable_path().get_base_dir() + "/resultado-godot.txt"
	var file := FileAccess.open(path, FileAccess.WRITE)
	if file: file.store_string(summary + "\n")
	print(summary)

func stats(name: String, a: PackedFloat32Array) -> String:
	var s := a.duplicate(); s.sort()
	var sum := 0.0
	for x in s: sum += x
	return "%-9s média %5.1f q/s · 1%% piores %6.1f ms · pior %6.1f ms · travadas >50 ms: %d" % [name, 1000.0 * s.size() / sum, s[int(s.size() * 0.99)], s[s.size() - 1], Array(s).filter(func(x): return x > 50.0).size()]

func _unhandled_key_input(e: InputEvent) -> void:
	if not e.pressed: return
	match e.keycode:
		KEY_ESCAPE: get_tree().quit()
		KEY_F1: label.visible = not label.visible
		KEY_SPACE: paused = not paused
		KEY_RIGHT: t += 1.0
		KEY_LEFT: t = maxf(0, t - 1.0)
