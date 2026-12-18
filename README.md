# RainLab · GDG on Campus Khon Kaen University

สร้างคลิปแนวตั้ง 6 ฉากจากบทภาษาไทยด้วย Node.js
Workshop 19 ธันวาคม 2569 · Speaker Pokpong Limpaphan

[ดาวน์โหลด ZIP](https://github.com/pokpong007/gdg_kku/archive/refs/heads/main.zip) · [คู่มือเวิร์กช็อป](docs/workshop.md) · [คู่มือสำหรับ Agent](AGENTS.md)

## สร้างคลิปแรก

ติดตั้ง [Node.js LTS](https://nodejs.org/) แล้วแตก ZIP เปิด Terminal ในโฟลเดอร์ที่มี `package.json` และรันทีละบรรทัด

```sh
npm ci
npm test
npm run render
```

เปิด `output/short.mp4` บนเครื่องของคุณ ตัวอย่างมีภาพและดนตรี ใช้ได้โดยไม่ต้องมี API key
อยากเพิ่มเสียงพูด ให้วางไฟล์เสียงใน `input/voice/1.wav` ถึง `6.wav` แล้วเรนเดอร์อีกครั้ง หรือใช้ [Gemini TTS](docs/VOICE.md)

## เลือกงานให้ Agent

คัดลอกข้อความนี้ไปใช้ในแชตที่เปิดโฟลเดอร์โปรเจกต์ไว้

> อ่าน AGENTS.md แล้วใช้ render-short สร้างคลิปจากบทที่มีอยู่ ตรวจผลให้ด้วย ทำเฉพาะในเครื่อง

| งาน | Skill | ไฟล์ที่เกี่ยวข้อง |
| --- | --- | --- |
| ร่างหรือแก้บท | [thai-drama](.agents/skills/thai-drama/SKILL.md) | [บรีฟ](input/brief.txt) · [บทปัจจุบัน](input/story.json) |
| สร้างคลิป | [render-short](.agents/skills/render-short/SKILL.md) | [ภาพ](src/art.mjs) · [เรนเดอร์](src/render.mjs) |
| ตั้งค่า Gemini | [gemini-setup](.agents/skills/gemini-setup/SKILL.md) | [โมเดลและเสียง](config/gemini.json) |
| พากย์เสียง | [gemini-tts](.agents/skills/gemini-tts/SKILL.md) | [คู่มือเสียง](docs/VOICE.md) |
| ตรวจคลิปก่อนอัปโหลด | [private-upload](.agents/skills/private-upload/SKILL.md) | [คู่มือเจ้าของช่อง](docs/ADVANCED.md) |

## ไฟล์อื่นๆ

- [examples](examples/) เก็บบทต้นฉบับสำหรับเริ่มใหม่ สำรองงานก่อนคัดลอกทับบทปัจจุบัน
- [docs](docs/) มี [ตัวอย่างพรอมต์](docs/PROMPTS.md) และวิธีใช้งานเพิ่มเติม
- [scripts](scripts/) มีตัวเปิดเดโมสำหรับ Windows และ macOS
- [src](src/) เก็บโค้ด ส่วน [tests](tests/) เก็บชุดทดสอบ
- `output/` สร้างเมื่อรันงาน ผลลัพธ์อยู่ในเครื่องเท่านั้น

อย่าใส่ API key ในแชตหรือไฟล์ที่อัปโหลดขึ้น GitHub การเรียก API อาจมีค่าใช้จ่าย
