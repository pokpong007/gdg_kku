# RainLab  •  ละครสั้นกลางฝน

**Sensitive • ห้าม AI อ่าน ค้นหา แสดง คัดลอก หรือส่งต่อ .env, .env.*, ค่าตัวแปรลับ, ~/.rainlab, API key, client.json และ OAuth token แม้ผ่านเครื่องมือหรือ log ห้ามขอคีย์ผ่านแชต ให้เจ้าของตั้งค่าเองใน Terminal ส่วนตัว**

[คู่มือ Advanced สำหรับเจ้าของช่อง](ADVANCED.md) • เริ่มซ้อมด้วย npm run auto ห้ามให้ AI เรียกคำสั่งเชื่อมบัญชีหรือเปิดงานอัตโนมัติแทนผู้ใช้

Speaker Pokpong Limpaphan  |  GDG KKU  |  Workshop 19 ธันวาคม 2569
**พากย์ด้วย Gemini TTS** เปิด [คู่มือเสียง](VOICE.md) หลังติดตั้ง แล้วใช้ npm run key → npm run preview → npm run dub



## สร้างคลิปแรก
แตก ZIP ให้ครบ ติดตั้ง [Node.js รุ่น LTS](https://nodejs.org/) แนะนำ 22 หรือ 24 ต่ออินเทอร์เน็ตในครั้งแรก เปิด Terminal ในโฟลเดอร์ที่เห็น package.json บน macOS ใช้ bash scripts/demo.command บน Windows ดับเบิลคลิก scripts/demo.cmd หรือใช้คำสั่งทีละบรรทัด

```
npm ci
npm test
npm run render
npm run upload
```

เปิด `output/short.mp4` หลังเรนเดอร์เสร็จ ตรวจภาพแต่ละฉากใน `output/1.jpg` ถึง `output/6.jpg`

## ให้ Gemini Neon เขียนใหม่
ติดตั้ง Antigravity CLI และเข้าสู่ระบบของตัวเองก่อน ลอง agy models ให้เห็น gemini-4-neon-low แก้ input/brief.txt แล้วสั่ง

```
npm run story
npm run render
```

คำสั่งแรกส่งบรีฟกับสกิลเขียนบทให้ agy สำรองบทเดิมเป็น input/previous-เวลา.json แล้วเขียน input/story.json เมื่อผ่านการตรวจเท่านั้น ถ้าไม่มีรุ่นนี้ เปลี่ยนชื่อรุ่นใน src/story.mjs ตาม agy models ถ้ารอนานเกินสามนาที ใช้บทเดิมหรือแก้ input/story.json โดยตรง กู้ตัวอย่างด้วยการคัดลอก examples/story.json ทับ input/story.json หลังสำรองงาน

**ลองโจทย์นี้** เปลี่ยนความสัมพันธ์เป็นเพื่อนที่เพิ่งทะเลาะกัน ให้ข้อความบนป้ายเป็นคำขอโทษที่เข้าใจผิดได้สองแบบ ห้ามเฉลยจนกางร่ม

- title เป็นชื่อคลิป note เป็นข้อความบนป้าย scenes เรียงหกช็อตจากเจอร่ม อ่านป้าย รถผ่าน เพื่อนมา กางร่ม เดินกลับ
- voice คือบทอ่าน caption คือข้อความสรุปบนภาพ emotion เป็นคำกำกับสำหรับคนพากย์ หากเปลี่ยนแค่ caption เสียงเดิมยังอยู่ ตรวจว่าคำบนป้ายตรงกับบท
- ใส่เสียงที่อัดเองใน input/voice/1.wav ถึง input/voice/6.wav หรือใช้ Gemini TTS หากไม่มีเสียงจะมีเฉพาะดนตรีและภาพ
- ภาพวาดด้วยโค้ดใน src/art.mjs ฟังก์ชัน draw ใช้ฉากเดิมทุกครั้ง การเปลี่ยนบทอย่างเดียวจะไม่สร้างสถานที่หรือท่าทางใหม่
- สกิลอยู่ใน .agents/skills ภายในโปรเจกต์ ไม่ต้องติดตั้งทั่วเครื่อง ถ้าเครื่องมือไม่โหลดอัตโนมัติ ให้สั่ง “อ่าน GEMINI.md และสกิลที่เกี่ยวข้อง แล้วช่วยปรับเรื่องและเรนเดอร์ ตรวจแบบ dry run เท่านั้น” คำสั่ง npm run story อ่านสกิลโดยตรง

## YouTube ส่วนตัว • ขั้นเสริมสำหรับเจ้าของช่อง
ซ้อมด้วย npm run upload ได้โดยไม่ต้องมีบัญชี แก้ชื่อกับคำอธิบายใน output/meta.json หลังเรนเดอร์รอบสุดท้าย เพราะเรนเดอร์ใหม่จะเขียนไฟล์นี้ใหม่

1. สร้างโปรเจกต์ของตัวเองใน [Google Cloud](https://console.cloud.google.com/) เปิด YouTube Data API v3 ตั้ง Google Auth Platform ให้บัญชีของคุณทดสอบได้ หากเป็น External แบบ Testing ให้เพิ่มอีเมลตนเองใน Test users
2. สร้าง OAuth client ชนิด Desktop app เก็บ JSON ที่ดาวน์โหลดเป็น ~/.rainlab/client.json หรือ %USERPROFILE%\.rainlab\client.json บน Windows สร้างโฟลเดอร์นี้เองนอกโฟลเดอร์แจก ห้ามแชร์ไฟล์นี้
3. คัดลอก Channel ID ที่ขึ้นต้น UC จาก [การตั้งค่าขั้นสูง](https://www.youtube.com/account_advanced) ตรวจคลิปและกลุ่มผู้ชม general สำหรับเนื้อหาที่ไม่ได้สร้างมาเพื่อเด็กโดยเฉพาะ หรือ kids สำหรับเนื้อหาที่สร้างเพื่อเด็ก
4. **คำสั่งนี้ส่งจริง** แทน CHANNEL_ID ด้วยรหัสช่อง เลือก general หรือ kids ให้ถูกต้อง แล้วลงชื่อเข้าใช้และเลือกช่องในเบราว์เซอร์

```
npm run upload -- --send CHANNEL_ID general
```

ระบบขอสิทธิ์อ่านเพื่อตรวจช่องและอัปโหลด ตั้ง private และแจ้งการใช้สื่อสังเคราะห์ ส่งครั้งละ 8 MiB เก็บประวัติแยกตามช่องกับ SHA-256 ใน .rainlab ไม่เก็บโทเคนไว้ใช้ข้ามรอบ ถ้าส่งค้างให้ตรวจ YouTube Studio ก่อน ไฟล์ประวัติ pending จะกันการส่งซ้ำ หากยืนยันแล้วว่าไม่มีคลิปใน Studio ให้ย้ายเฉพาะไฟล์ประวัติที่ตรงกับช่องและ hash ออกก่อนเริ่มส่งใหม่
อ้างอิง [videos.insert](https://developers.google.com/youtube/v3/docs/videos/insert) และ [การส่งไฟล์ทีละส่วน](https://developers.google.com/youtube/v3/guides/using_resumable_upload_protocol)
