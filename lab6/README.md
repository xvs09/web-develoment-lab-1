# Лаборатори 6 — CSS3 Animation, Transform, Custom Properties ба Multimedia

## Файлын бүтэц
- `index.html` — семантик HTML, 6 зураг, 3D карт, видео, iframe, inline SVG
- `style.css` — CSS custom properties, responsive grid, transition/transform, keyframes, reduced motion
- `script.js` — Dark/Light theme болон flip товчны үйлдэл
- `img/photo1.jpg` … `photo6.jpg` — жишээ зураг (өөрийн зургаар сольж болно)
- `video/clip.mn.vtt` — Монгол хадмалын жишээ
- `video/clip.mp4`, `video/clip.webm` — өөрийн видео файлыг энд нэмнэ

## Ажиллуулах
`index.html` файлыг VS Code Live Server-ээр нээх эсвэл browser дээр нээнэ. Зурагнууд локал учир интернетгүй үед ч харагдана. Google Maps iframe нь интернет шаарддаг.

## Видео нэмэх
Өөрийн `clip.mp4` болон `clip.webm` файлыг `video/` хавтаст хуулна. `clip.mn.vtt` нь хадмалын жишээ бөгөөд өөрийн видеоны яриатай тааруулан хугацаа, текстийг засна. Одоогоор ZIP-д бодит видео файл байхгүй тул video player-д өөрийн бичлэг нэмэх шаардлагатай.

## Шалгуулахад үзүүлэх зүйлс
1. Зураг дээр hover хийх, Tab-аар focus авч scale эффект үзүүлэх.
2. Зурагнууд `--i` custom property ашиглан дараалалтай гарч ирэх.
3. Flip card-ыг товчоор эргүүлэх; CSS-д `perspective`, `preserve-3d`, `backface-visibility` ашигласан.
4. Dark/Light товч дарж theme солих; `:root` болон `[data-theme="dark"]` токенуудыг харуулах.
5. DevTools/OS дээр Reduce motion тохиргоог идэвхжүүлэхэд animation, transition багасах.
6. Video controls, Монгол captions track, Google Maps iframe, inline SVG-г үзүүлэх.

## GitHub-д оруулах
```bash
git checkout -b lab6
git add .
git commit -m "Complete Lab 6 gallery"
git push -u origin lab6
```
GitHub repository-ийн Settings → Pages хэсэгт `Deploy from a branch` сонгоод `lab6` branch, `/(root)` folder-ийг тохируулна.
