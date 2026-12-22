# -I: taramanın içinden dışa dik (ortografik) bakış: orto.py dosya çıktı px  ad:cx,cy,cz,dx,dy,dz,ölçek …
import bpy, sys, numpy as np
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]; f,out,px=A[0],A[1],int(A[2]); bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f); sc=bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.samples=4; sc.cycles.use_denoising=False; sc.cycles.max_bounces=0; sc.view_settings.view_transform='Standard'; sc.render.film_transparent=True
for m in bpy.data.materials:
    if m.node_tree:
        t=next((n for n in m.node_tree.nodes if n.type=='TEX_IMAGE'),None); o=next((n for n in m.node_tree.nodes if n.type=='OUTPUT_MATERIAL'),None)
        if t and o: e=m.node_tree.nodes.new('ShaderNodeEmission'); m.node_tree.links.new(t.outputs[0],e.inputs[0]); m.node_tree.links.new(e.outputs[0],o.inputs[0])
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); cam.data.type='ORTHO'; cam.data.clip_start=1e-4; cam.data.clip_end=1e5; sc.collection.objects.link(cam); sc.camera=cam
for q in A[3:]:
    ad,v=q.split(':'); v=[float(x) for x in v.split(',')]; cam.location=v[:3]; d=Vector(v[3:6]); cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); cam.data.ortho_scale=v[6]; sc.render.resolution_x=sc.render.resolution_y=px; sc.render.filepath=f'{out}-{ad}.png'; bpy.ops.render.render(write_still=True)
