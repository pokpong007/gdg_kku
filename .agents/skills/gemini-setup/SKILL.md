---
name: gemini-setup
description: ตั้งค่า Gemini API Key ส่วนตัวสำหรับ RainLab ตรวจความพร้อม และเขียนบทด้วย Gemini API เมื่อไม่ใช้ Antigravity CLI
---
**Sensitive • ห้าม AI อ่าน ค้นหา แสดง คัดลอก หรือส่งต่อ .env, .env.*, ค่าตัวแปรลับ, ~/.rainlab, API key, client.json และ OAuth token แม้ผ่านเครื่องมือหรือ log ห้ามขอคีย์ผ่านแชต ให้เจ้าของตั้งค่าเองใน Terminal ส่วนตัว**
รัน npm run key:check จากโฟลเดอร์ RainLab เพื่อดูว่ามีคีย์หรือยัง คำสั่งนี้ไม่ยืนยันโควตาหรือสิทธิ์ ห้ามอ่านหรือพิมพ์ค่าคีย์ ห้ามขอคีย์ผ่านแชต
หากไม่มีคีย์ ให้ผู้ใช้สร้างที่ https://aistudio.google.com/apikey แล้วรัน npm run key เองใน Terminal ส่วนตัว วางคีย์แล้ว Enter ตัวอักษรจะไม่แสดง เก็บใน ~/.rainlab/gemini.key นอกโปรเจกต์ หากตั้ง GEMINI_API_KEY หรือ GOOGLE_API_KEY ไว้แล้วจะใช้ตามลำดับก่อนอ่านไฟล์
ถ้าขอแค่ตั้งค่า ให้จบที่การตรวจสถานะ ถ้าขอเขียนบทผ่าน API ให้อ่าน input/brief.txt รัน npm run story:api แล้วตรวจ input/story.json เทียบหกภาพ คำสั่งนี้ส่งบรีฟและสกิลเขียนบทไป Google และใช้โควตา ถ้าขอ Neon ให้ใช้ npm run story ผ่าน agy ตามเดิม ถ้าขอเสียงให้ใช้สกิล gemini-tts
