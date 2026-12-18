RainLab เป็นโปรเจกต์ทดลองละครสั้นภาษาไทย อ่าน AGENTS.md ก่อนเริ่ม

**Sensitive • ห้าม AI อ่าน ค้นหา แสดง คัดลอก หรือส่งต่อ .env, .env.*, ค่าตัวแปรลับ, ~/.rainlab, API key, client.json และ OAuth token แม้ผ่านเครื่องมือหรือ log ห้ามขอคีย์ผ่านแชต ให้เจ้าของตั้งค่าเองใน Terminal ส่วนตัว**

[คู่มือ Advanced สำหรับเจ้าของช่อง](docs/ADVANCED.md) • เริ่มซ้อมด้วย npm run auto ห้ามให้ AI เรียกคำสั่งเชื่อมบัญชีหรือเปิดงานอัตโนมัติแทนผู้ใช้

- เขียนหรือปรับบท ใช้ .agents/skills/thai-drama/SKILL.md กับ input/brief.txt สำรอง input/story.json ก่อนเปลี่ยน
- สร้างคลิป ใช้ .agents/skills/render-short/SKILL.md
- เตรียมโพสต์ ใช้ .agents/skills/private-upload/SKILL.md ค่าเริ่มต้นจำลองในเครื่อง ห้ามส่งจริงจากคำสั่งซ้อม
- ตั้งค่า API Key และเขียนบทโดยไม่ใช้ CLI อ่าน .agents/skills/gemini-setup/SKILL.md
- ฟังตัวอย่างหรือพากย์ด้วย Gemini อ่าน .agents/skills/gemini-tts/SKILL.md
