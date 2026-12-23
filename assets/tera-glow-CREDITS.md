# Terastallization visuals

Crystal pattern and sparkle assets are from pagefaultgames/pokerogue-assets, commit db4e85db64fba369b67af0e79d8a0c8dadd5c757, images/effects/tera.png and tera_sparkle.png.
The blending is adapted from the PokéRogue SpritePipeline fragment shader by Pagefault Games, FlashfyreDev and SirzBenjie, AGPL-3.0-only.
Source reference https://github.com/pagefaultgames/pokerogue/blob/beta/src/pipelines/glsl/sprite-frag-shader.frag

The local-file texture cache contains the same existing Pokémon images, encoded without changing their pixels. It is loaded only when a local HTML needs its first Tera texture. HTTPS uses the existing image files.
