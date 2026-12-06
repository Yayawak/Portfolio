# Portfolio

Live: https://yayawak.github.io/Portfolio/

Static site (HTML + CSS + one script), no build step. Look: warm paper background, plum accent, Patrick Hand SC headings, Hanken Grotesk body, DM Mono details (all in `site.css` variables at the top). Previous looks are kept in `snapshot-*` branches. Content lives in `data/*.json`; every push to `main` redeploys GitHub Pages (`.github/workflows/static.yml`) in about a minute.

## แก้เนื้อหา (ไม่ต้องแตะโค้ด)

### ทางที่ 1: หน้าแอดมิน Pages CMS (แนะนำ)
1. เปิด https://app.pagescms.org แล้วกด **Sign in with GitHub**
2. ครั้งแรกจะให้ติดตั้ง GitHub App "Pages CMS" → เลือก **Only select repositories** → เลือก `Portfolio` → Install
3. เลือก repo `Yayawak/Portfolio` (branch `main`) จะเห็นเมนูซ้าย 3 อัน:
   - **Projects** เพิ่ม/แก้/ลบ/ลากเรียงโปรเจ็กต์ อัปโหลดรูปได้ (รูปแรก = รูปบนการ์ด)
   - **Tech stack** เพิ่มเครื่องมือ: ใส่ชื่อ + icon slug จาก https://simpleicons.org (เช่น `react`, `nextdotjs`) หรืออัปโหลดโลโก้เอง
   - **Home page text** หัวข้อ ย่อหน้าแนะนำ quick facts ประสบการณ์ ข้อความติดต่อ
4. กด **Save** = commit เข้า `main` → รอ ~1 นาที เว็บอัปเดตเอง

### ทางที่ 2: แก้ไฟล์เอง
| อยากแก้ | ไฟล์ |
|---|---|
| โปรเจ็กต์ (เรียงตามลำดับในไฟล์) | `data/projects.json` |
| ไอคอน tech stack | `data/tools.json` (ไอคอนเก็บไว้ที่ `assets/icons/<slug>.svg`; slug ใหม่จะโหลดจาก simpleicons CDN ให้เอง) |
| ข้อความหน้าแรก / ประสบการณ์ | `data/site.json` |
| รูปโปรเจ็กต์ | `assets/projects/<slug>/` แล้วใส่ path ใน `images` เช่น `assets/projects/cue-club/home.png` |
| หน้าตา | `site.css` · โครงหน้า `index.html`, `project.html` · การแสดงผล `script.js` |

เพิ่มโปรเจ็กต์ใหม่: copy ก้อน `{ ... }` ใน `projects.json` มาแก้ ต้องมี `slug` ไม่ซ้ำ (ตัวเล็ก ไม่มีเว้นวรรค) ช่องที่เว้นว่างจะไม่แสดง

ดูในเครื่องก่อน push: `python3 -m http.server 8000` แล้วเปิด http://localhost:8000

## Project fields
`title, slug, year, role, tags[], short (card), summary (case intro), images[], demo, github, overview, features[], architecture, challenges[], process[], lessons[], stack[]`
