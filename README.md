# Shop — Frontend

หน้าเว็บจัดการสินค้าของร้านค้าออนไลน์ เรียก API จาก [backend-shop](https://github.com/DeWorldR/backend-shop)

**Tech:** Next.js (App Router) · React · TypeScript · Tailwind CSS · Axios · React Hook Form · Zod

## หน้าในระบบ
| Path | หน้า |
|---|---|
| `/product` | รายการสินค้า |
| `/product/[id]` | รายละเอียดสินค้า |
| `/product/create` | เพิ่มสินค้า |
| `/product/edit/[id]` | แก้ไขสินค้า |

ฟอร์มเพิ่มและแก้ไขสินค้าตรวจข้อมูลด้วย Zod ผ่าน React Hook Form ส่วนการเรียก API รวมไว้ที่ `app/services/product.service.ts`

## รันในเครื่อง
```bash
npm install
npm run dev   # เปิด backend-shop ไว้ที่ http://localhost:3000 ก่อน
```
