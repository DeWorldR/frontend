'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

// 1. กำหนด Schema สำหรับตรวจสอบข้อมูล
const productSchema = z.object({
  name: z.string().min(1, 'กรุณากรอกชื่อสินค้า'),
  price: z.coerce.number().min(1, 'ราคาต้องมากกว่า 0'),
  description: z.string().optional(),
});

type ProductFormInputs = z.infer<typeof productSchema>;

export default function CreateProduct() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);

  // --- State สำหรับระบบเลือกสี ---
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const colorPresets = ['#000000', '#FFFFFF', '#FF0000', '#0000FF', '#008000', '#FFFF00', '#808080', '#FFC0CB', '#FFA500', '#800080'];

  const { register, handleSubmit, formState: { errors } } = useForm<ProductFormInputs>({
    resolver: zodResolver(productSchema) as any,
  });

  // ฟังก์ชันเพิ่ม/ลบสี
  const toggleColor = (color: string) => {
    if (selectedColors.includes(color)) {
      setSelectedColors(selectedColors.filter(c => c !== color));
    } else {
      setSelectedColors([...selectedColors, color]);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setImagePreview(URL.createObjectURL(selectedFile));
    }
  };

  const onSubmit = async (data: ProductFormInputs) => {
    setServerError(null);
    try {
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('price', data.price.toString());
      formData.append('description', data.description || '');
      
      // ส่งสีจาก State selectedColors แทนการพิมพ์
      selectedColors.forEach(color => formData.append('colors[]', color));

      if (file) {
        formData.append('image', file); //
      }
      
      await axios.post('http://localhost:3000/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      router.push('/product');
    } catch (error: any) {
      const msg = error.response?.data?.message;
      setServerError(Array.isArray(msg) ? msg.join(', ') : msg || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-xl bg-white rounded-[3rem] shadow-[0_25px_60px_rgba(0,0,0,0.1)] p-12 border border-white font-sans">
        
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">เพิ่มสินค้าใหม่</h1>
          <p className="text-gray-400 mt-2 font-bold text-sm tracking-wide">ระบุรายละเอียดและเลือกสีของสินค้า</p>
          <div className="h-1.5 w-12 bg-blue-600 mx-auto mt-4 rounded-full"></div>
        </div>

        {serverError && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 font-black text-xs text-center">
            ⚠️ {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          
          {/* ส่วนอัปโหลดรูปภาพ */}
          <div className="flex flex-col items-center mb-6">
            <div className="w-48 h-48 rounded-[2.5rem] overflow-hidden border-4 border-dashed border-gray-200 bg-gray-50 relative group transition-all hover:border-blue-400 shadow-inner">
              {imagePreview ? (
                <img src={imagePreview} className="w-full h-full object-cover animate-in zoom-in-95 duration-300" alt="Preview" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                  <span className="text-5xl mb-3">📸</span>
                  <span className="text-[10px] font-black uppercase tracking-widest">เลือกรูปสินค้า</span>
                </div>
              )}
              <label className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer flex items-center justify-center">
                <input type="file" className="hidden" onChange={onFileChange} accept="image/*" />
                <span className="text-white text-xs font-black uppercase tracking-widest">เปลี่ยนรูปภาพ</span>
              </label>
            </div>
          </div>

          {/* ชื่อสินค้า */}
          <div className="space-y-2">
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">ชื่อสินค้า</label>
            <input
              {...register('name')}
              className={`w-full px-7 py-4 bg-gray-50 border-2 rounded-2xl outline-none transition-all text-gray-900 font-black placeholder:text-gray-300 ${
                errors.name ? 'border-red-200 bg-red-50' : 'border-transparent focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50'
              }`}
              placeholder="เช่น IPHONE 15 PRO"
            />
            {errors.name && <p className="text-[10px] text-red-500 font-black ml-2 mt-1 uppercase tracking-wider">! {errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-6">
            {/* ราคา */}
            <div className="space-y-2">
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">ราคา (บาท)</label>
              <input
                type="number"
                {...register('price')}
                className="w-full px-7 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:ring-4 focus:ring-blue-50 focus:bg-white focus:border-blue-500 outline-none transition-all text-gray-900 font-black placeholder:text-gray-300"
                placeholder="0.00"
              />
            </div>
            
            {/* คลิกเลือกสีเอง (Color Picker Input) */}
            <div className="space-y-2">
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">เลือกสีใหม่</label>
              <div className="flex items-center gap-3 bg-gray-50 px-5 py-3 rounded-2xl h-[60px]">
                <input 
                  type="color" 
                  className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
                  onChange={(e) => toggleColor(e.target.value)}
                  title="จิ้มเลือกสีตามใจชอบ"
                />
                <span className="text-[10px] font-bold text-gray-400 leading-tight">คลิกไอคอน<br/>เพื่อเลือกสี</span>
              </div>
            </div>
          </div>

          {/* แสดงสีที่เลือกไว้ (Color Swatches) */}
          <div className="space-y-3">
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">สีที่เลือกแล้ว (คลิกเพื่อลบ)</label>
            <div className="flex flex-wrap gap-3 p-5 bg-gray-50/50 rounded-3xl border-2 border-dashed border-gray-100 min-h-[90px]">
              {selectedColors.length > 0 ? selectedColors.map((color) => (
                <div key={color} className="relative group animate-in fade-in zoom-in-75 duration-200">
                  <div 
                    className="w-10 h-10 rounded-full border-2 border-white shadow-md cursor-pointer hover:scale-110 transition-transform active:scale-90"
                    style={{ backgroundColor: color }}
                    onClick={() => toggleColor(color)}
                    title="คลิกเพื่อลบสีนี้ออก"
                  />
                  <div className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">×</div>
                </div>
              )) : (
                <p className="text-gray-300 text-[10px] font-bold m-auto uppercase tracking-widest">ยังไม่มีการเลือกสี...</p>
              )}
            </div>
            
            {/* ถาดสีแนะนำ (Presets) */}
            <div className="flex flex-wrap gap-2.5 px-2">
              {colorPresets.map(preset => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => toggleColor(preset)}
                  className={`w-6 h-6 rounded-full border border-gray-100 transition-all hover:scale-125 ${selectedColors.includes(preset) ? 'ring-2 ring-blue-500 ring-offset-2 scale-110' : ''}`}
                  style={{ backgroundColor: preset }}
                />
              ))}
            </div>
          </div>

          {/* รายละเอียด */}
          <div className="space-y-2">
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">รายละเอียดสินค้า</label>
            <textarea
              {...register('description')}
              rows={3}
              className="w-full px-7 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:ring-4 focus:ring-blue-50 focus:bg-white focus:border-blue-500 outline-none transition-all text-gray-900 font-bold placeholder:text-gray-300 resize-none"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-8 border-t-2 border-gray-50">
            <Link href="/product" className="text-gray-400 font-black text-sm uppercase tracking-widest hover:text-gray-900 transition-colors">
              ยกเลิก
            </Link>
            <button
              type="submit"
              className="px-14 py-4 bg-blue-600 text-white font-black text-lg rounded-[1.2rem] shadow-[0_15px_35px_rgba(37,99,235,0.3)] hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all uppercase tracking-tighter"
            >
              บันทึกสินค้า
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}