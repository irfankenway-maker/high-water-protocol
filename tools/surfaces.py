# Makes the two pictures with all wall, floor and metal surfaces (4 x 4 squares) from Poly Haven textures (CC0).
# Colour is evened out around middle grey, because the level gives every wall its own colour. The second picture holds the bumps (red, green) and the roughness (blue).
import sys, numpy as np
from PIL import Image
src, S = sys.argv[1], 512
L = [('plastered_wall_04', .3, .8), ('brushed_concrete', .4, 1.15), ('painted_plaster_wall', .3, 1.2), ('rounded_square_tiled_wall', .3, 1), ('blue_metal_plate', .15, 1), ('weathered_planks', .7, 1.1), ('asphalt_02', .3, 1), ('factory_brick', .6, 1), ('interior_tiles', .6, .9), ('white_plaster_02', .3, .7), ('hessian_230', .4, .9), ('leafy_grass', .9, 1), ('rusty_metal_03', .9, .8), ('denim_fabric_03', .1, .9), ('terrazzo_tiles', .5, 1.3), ('corrugated_iron_02', .2, 1)]
A, N = Image.new('RGB', (S * 4, S * 4)), Image.new('RGB', (S * 4, S * 4))
for i, (k, sat, con) in enumerate(L):
    at = (i % 4 * S, i // 4 * S); c = np.asarray(Image.open(f'{src}/{k}.d.jpg').convert('RGB').resize((S, S), 3)).astype('f4') / 255; g = c.mean(2, keepdims=True); c = g + (c - g) * sat; m = c.mean((0, 1)); c = 0.5 * (1 + (c / m - 1) * con); A.paste(Image.fromarray((c.clip(0, 1) * 255).astype('u1')), at)
    try: r = np.asarray(Image.open(f'{src}/{k}.r.jpg').convert('L').resize((S, S), 3))
    except FileNotFoundError: r = np.asarray(Image.open(f'{src}/{k}.arm.jpg').convert('RGB').resize((S, S), 3))[..., 1]
    n = np.asarray(Image.open(f'{src}/{k}.n.jpg').convert('RGB').resize((S, S), 3)).copy(); n[..., 2] = r; N.paste(Image.fromarray(n), at); print(i, k, 'rough', int(r.mean()))
A.save('public/tex/surf.col.webp', quality=82, method=6); N.save('public/tex/surf.nor.webp', quality=86, method=6)
