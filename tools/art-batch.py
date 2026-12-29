#!/usr/bin/env python3
"""Pixel-art batch for BASIC mode — Node 2 ComfyUI via pop tunnel :18188.

Canonical Qwen-Image-2.1 graph (copied from padezh-russian-tetris/tools/art-batch.py).
Outputs to src/art/basic/ (resumable: skip existing).

Wave 1 items:
  4 painted banner scenes (JJK plates: 09 letterpost, 14 hens, 14 garden, 15 yard)
  24 produce icons (12 fruits + 12 vegetables — B03)
  6 animal icons (B04)
  1 dedushka bust (B02 cast)

Art-direction rules honoured in the prompts:
  - text-free art (Cyrillic is DOM — rule 1): mailbox plates blank, trough
    plates blank, no signs, no letters, no numbers
  - plate hex as style guidance (rule 6), protocol red #C1121F + cream
    #F2E8DC ride on every scene (rule 2)
  - icons are sprite-on-plain-cream: the game draws them inside tiles
"""
import json, urllib.request, pathlib, sys, time, zlib

BASE = "http://127.0.0.1:18188"
OUT = pathlib.Path("/AI/agents/workspaces/_active/padezh-mishima-build/src/art/basic")
OUT.mkdir(parents=True, exist_ok=True)

STYLE = ("pixel art, 16-bit game art, crisp hard pixel edges, flat shading, "
         "limited palette, retro game sprite")
NEG = ("photograph, 3d render, cgi, realistic, painterly, soft gradients, blurry, "
       "text, letters, numbers, watermark, logo, extra limbs, deformed hands")

# --- painted scenes: 480x270-class plates at 1024x576, JJK palette hex in prompt ---
JJK09 = "palette: cream FFF1E9, morning blue 30669B, deep green 24321A, sage 9CA486, pale straw E9E4C6, small accents of red C1121F"
JJK14 = "palette: dawn navy 222D55, yard green 416239, straw gold D7A03E, blush F0D9C9, steel 37536C, small accents of red C1121F"
JJK14G = "palette: dominant field green 416239, soil D7A03E, path F0D9C9, crop greens 63C74D 3E8948 265C42, dawn navy 222D55 sky, accents of red C1121F"
JJK15 = "palette: dusk blue 26334D, hay gold C8AB1A, warm paper FBD9B9, barn wood 3A4C6E, deep shadow 141D2C, accents of red C1121F"

SCENES = [
    ("bg-letterpost", 1024, 576,
     f"side view of a Russian dacha fence at the gate in soft morning light: a wooden post carries TWO blank metal mailboxes nailed to it, one BIG box on the left and one SMALL box on the right, red-painted trim on the boxes, white picket fence boards, a cat sitting on the fence rail, a dirt road going off to the left, a tree line on the horizon, {JJK09}, {STYLE}, no text on the mailboxes"),
    ("bg-hens", 1024, 576,
     f"a Russian dacha chicken yard at dawn: a wooden coop with a slanted roof on the left, a low fence hen yard in the middle with a few hens pecking, egg baskets sitting on a small wooden cart on the right, straw on the ground, {JJK14}, {STYLE}"),
    ("bg-garden", 1024, 576,
     f"a Russian dacha vegetable garden: neat garden beds in rows with soil paths between them, a small glass greenhouse at the back, an apple tree on the left with red apples, two woven baskets half-full of vegetables, a watering can, a father gardener silhouette in a hat working mid-harvest in the middle distance, {JJK14G}, {STYLE}"),
    ("bg-yard", 1024, 576,
     f"a farm animal yard at dusk: a low wooden barn with open doors on the right, a chicken coop run on the left, a goat pen with a goat, a cow standing near the barn, THREE wooden feed troughs in a row in the foreground each with a BLANK wooden plate on its front, hay bales, {JJK15}, {STYLE}, no text on the plates"),
]

# --- produce icons: one prompt per item, 256x256, plain cream background ---
CREAM = "plain flat cream background F2E8DC, whole item centered, side view"
PRODUCE = [
    ("ic-apple",      "one red apple with a small leaf"),
    ("ic-pear",       "one green-yellow pear"),
    ("ic-plum",       "one purple plum"),
    ("ic-apricot",    "one orange apricot"),
    ("ic-cherry",     "two red cherries on a stem"),
    ("ic-strawberry", "one red strawberry with green leaves"),
    ("ic-raspberry",  "one raspberry, cluster of small drupelets, red-pink"),
    ("ic-currant",    "a small bunch of translucent red currant berries on a stem"),
    ("ic-gooseberry", "two green gooseberries, striped"),
    ("ic-peach",      "one peach with blush, fuzzy skin suggested by dithering"),
    ("ic-watermelon", "one round watermelon, dark green stripes"),
    ("ic-melon",      "one round cantaloupe melon, netted skin"),
    ("ic-cucumber",   "one dark green cucumber"),
    ("ic-tomato",     "one red tomato with green stem"),
    ("ic-carrot",     "one orange carrot with green tops"),
    ("ic-beet",       "one deep red beetroot with leafy green tops"),
    ("ic-cabbage",    "one round green cabbage with layered leaves"),
    ("ic-onion",      "one onion, golden skin, with a short dry stem"),
    ("ic-potato",     "two brown potatoes, oval, with eyes"),
    ("ic-zucchini",   "one dark green zucchini"),
    ("ic-pumpkin",    "one orange pumpkin with ribs and a stem"),
    ("ic-peas",       "one green pea pod with three round peas visible inside"),
    ("ic-radish",     "one red radish with a white tip and green leaves"),
    ("ic-eggplant",   "one purple eggplant with a green cap"),
]

ANIMALS = [
    ("an-hen",     "a brown hen, side view, plump, red comb, pecking stance"),
    ("an-rooster", "a rooster, side view, red comb and wattle, dark green tail feathers, upright proud stance"),
    ("an-goat",    "a white goat named Zorka, side view, small horns, short beard, standing"),
    ("an-cow",     "a black-and-white dairy cow, side view, standing, udder visible"),
    ("an-duck",    "a white duck with orange beak, side view, standing"),
    ("an-goose",   "a grey-white goose with orange beak, side view, long neck, standing"),
]

BUSTS = [
    ("dedushka-bust", 512, 512,
     f"head and shoulders bust portrait of a round jolly old Russian grandfather, white moustache, soft ushanka-lite cap, unlit pipe near his hand, sunflower seeds in one hand, warm kind eyes, quilted jacket, plain cream background, {STYLE}"),
]

ITEMS = []
for name, w, h, p in SCENES:
    ITEMS.append((name, w, h, p))
for name, desc in PRODUCE:
    ITEMS.append((name, 256, 256, f"{desc}, {CREAM}, {STYLE}"))
for name, desc in ANIMALS:
    ITEMS.append((name, 256, 256, f"{desc}, {CREAM}, {STYLE}"))
for name, w, h, p in BUSTS:
    ITEMS.append((name, w, h, p))


def post(path, data):
    req = urllib.request.Request(BASE + path, data=json.dumps(data).encode(),
                                 headers={"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req, timeout=30))


def get_json(path):
    return json.load(urllib.request.urlopen(BASE + path, timeout=30))


def wf(prompt, w, h, seed):
    return {
        "1": {"class_type": "UNETLoader", "inputs": {"unet_name": "qwen_image_2.1_int8_convrot.safetensors", "weight_dtype": "default"}},
        "2": {"class_type": "CLIPLoader", "inputs": {"clip_name": "qwen3vl_8b_int8_convrot.safetensors", "type": "qwen_image", "device": "default"}},
        "3": {"class_type": "CLIPTextEncode", "inputs": {"text": prompt, "clip": ["2", 0]}},
        "4": {"class_type": "CLIPTextEncode", "inputs": {"text": NEG, "clip": ["2", 0]}},
        "5": {"class_type": "EmptySD3LatentImage", "inputs": {"width": w, "height": h, "batch_size": 1}},
        "6": {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": ["1", 0], "shift": 3.1}},
        "7": {"class_type": "KSampler", "inputs": {"seed": seed, "steps": 28, "cfg": 4.0, "sampler_name": "euler", "scheduler": "simple", "denoise": 1.0, "model": ["6", 0], "positive": ["3", 0], "negative": ["4", 0], "latent_image": ["5", 0]}},
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["7", 0], "vae": ["9", 0]}},
        "9": {"class_type": "VAELoader", "inputs": {"vae_name": "qwen_image_2.1_vae_bf16.safetensors"}},
        "10": {"class_type": "SaveImage", "inputs": {"filename_prefix": "padezh/basic", "images": ["8", 0]}},
    }


def main():
    # verify model names exist (fail fast)
    def opts(node, key):
        v = get_json(f"/object_info/{node}")[node]["input"]["required"][key]
        return v[0] if isinstance(v, list) and isinstance(v[0], list) else v
    unet = opts("UNETLoader", "unet_name")
    vae = opts("VAELoader", "vae_name")
    clip = opts("CLIPLoader", "clip_name")
    for name, o in [("UNET", unet), ("VAE", vae), ("CLIP", clip)]:
        print(name, "count", len(o))
    assert "qwen_image_2.1_int8_convrot.safetensors" in unet, "UNET missing"
    assert "qwen_image_2.1_vae_bf16.safetensors" in vae, "VAE missing"
    assert "qwen3vl_8b_int8_convrot.safetensors" in clip, "CLIP missing"

    for name, w, h, prompt in ITEMS:
        dest = OUT / f"{name}.png"
        if dest.exists() and dest.stat().st_size > 10000:
            print("SKIP", name, flush=True); continue
        seed = zlib.crc32(name.encode()) & 0xffffffff   # stable across runs (hash() is salted)
        g = wf(prompt, w, h, seed=seed)
        pid = post("/prompt", {"prompt": g})["prompt_id"]
        print("SUBMIT", name, pid, flush=True)
        for _ in range(150):
            hist = get_json(f"/history/{pid}")
            if pid in hist:
                st = hist[pid].get("status", {})
                if st.get("status_str") == "error":
                    print("ERROR", name, st); sys.exit(1)
                if st.get("completed"):
                    break
            time.sleep(5)
        else:
            print("TIMEOUT", name); sys.exit(1)
        out = hist[pid]["outputs"]["10"]["images"][0]
        data = urllib.request.urlopen(f"{BASE}/view?filename={out['filename']}&type={out['type']}&subfolder={out.get('subfolder','')}", timeout=30).read()
        dest.write_bytes(data)
        print("WROTE", dest.name, len(data), "bytes", flush=True)


if __name__ == "__main__":
    main()