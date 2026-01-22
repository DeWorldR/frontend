'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const productSchema = z.object({
  name: z.string().min(1, 'กรุณากรอกชื่อสินค้า'),
  price: z.coerce.number().min(1, 'ราคาต้องมากกว่า 0'),
  description: z.string().optional(),
});

type ProductFormInputs = z.infer<typeof productSchema>;

export default function EditProduct() {
  const router = useRouter();
  const params = useParams();
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  
  // --- เพิ่ม State สำหรับจัดการสี ---
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const colorPresets = ['#000000', '#FFFFFF', '#FF0000', '#0000FF', '#008000', '#FFFF00', '#808080', '#FFC0CB', '#FFA500', '#800080'];

  const API_URL = "http://localhost:3000";

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProductFormInputs>({
    resolver: zodResolver(productSchema) as any,
  });

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`${API_URL}/products/${params.id}`);
        const data = res.data;

        if (data.imageUrl) {
          setImagePreview(`${API_URL}/uploads/${data.imageUrl}`);
        }

        // โหลดสีเดิมเข้า State
        if (data.colors && Array.isArray(data.colors)) {
          setSelectedColors(data.colors);
        }
        
        reset(data);
        setLoading(false);
      } catch (err) {
        setServerError('ไม่พบข้อมูลสินค้านี้');
        setLoading(false);
      }
    };
    if (params.id) fetchProduct();
  }, [params.id, reset]);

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
    try {
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('price', data.price.toString());
      formData.append('description', data.description || '');

      // ส่งสีจาก State เข้า FormData
      selectedColors.forEach(color => formData.append('colors[]', color));

      if (file) {
        formData.append('image', file); //
      }

      await axios.patch(`${API_URL}/products/${params.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      router.push('/product');
    } catch (error: any) {
      setServerError('แก้ไขไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen bg-[#f3f4f6]">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f3f4f6] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-xl bg-white rounded-[3rem] shadow-[0_25px_60px_rgba(0,0,0,0.1)] p-12 border border-white">

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">แก้ไขสินค้า</h1>
          <p className="text-gray-400 text-sm mt-1 font-bold tracking-wide">จัดการข้อมูลและเลือกสีที่คุณต้องการ</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">

          {/* ส่วนรูปภาพ */}
          <div className="flex flex-col items-center gap-4">
            <div className="w-44 h-44 rounded-[2.5rem] overflow-hidden border-4 border-gray-100 shadow-inner bg-gray-50 relative group transition-all hover:border-blue-200">
              {imagePreview ? (
                <img src={imagePreview} className="w-full h-full object-cover" alt="Preview" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300 font-bold">No Image</div>
              )}
              <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <span className="text-white text-xs font-black uppercase tracking-widest">เปลี่ยนรูป</span>
                <input type="file" className="hidden" onChange={onFileChange} accept="image/*" />
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">ชื่อสินค้า</label>
            <input
              {...register('name')}
              className="w-full px-7 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all text-gray-900 font-black placeholder:text-gray-300"
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">ราคา (THB)</label>
              <input
                type="number"
                {...register('price')}
                className="w-full px-7 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all text-gray-900 font-black"
              />
            </div>

            {/* --- ส่วนเลือกสี (Color Picker) --- */}
            <div className="space-y-2">
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">เพิ่มสีใหม่</label>
              <div className="flex items-center gap-3 bg-gray-50 px-4 py-3 rounded-2xl">
                <input 
                  type="color" 
                  className="w-8 h-8 rounded-lg cursor-pointer border-none bg-transparent"
                  onChange={(e) => toggleColor(e.target.value)}
                  title="จิ้มเลือกสีเอง"
                />
                <span className="text-[10px] font-bold text-gray-400">คลิกที่ไอคอนเพื่อเลือกสี</span>
              </div>
            </div>
          </div>

          {/* รายการสีที่เลือกแล้ว */}
          <div className="space-y-3">
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">สีที่เลือกไว้</label>
            <div className="flex flex-wrap gap-3 p-5 bg-gray-50/50 rounded-3xl border-2 border-dashed border-gray-100 min-h-[80px]">
              {selectedColors.length > 0 ? selectedColors.map((color) => (
                <div key={color} className="relative group">
                  <div 
                    className="w-8 h-8 rounded-full border-2 border-white shadow-md cursor-pointer hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                    onClick={() => toggleColor(color)}
                    title="คลิกเพื่อลบสีนี้"
                  />
                  <div className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none">×</div>
                </div>
              )) : (
                <p className="text-gray-300 text-[10px] font-bold m-auto">ยังไม่มีการเลือกสี...</p>
              )}
            </div>
            
            {/* ถาดสีมาตรฐาน (Presets) */}
            <div className="flex flex-wrap gap-2.5 px-2">
              {colorPresets.map(preset => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => toggleColor(preset)}
                  className={`w-5 h-5 rounded-full border border-gray-100 transition-all hover:scale-125 ${selectedColors.includes(preset) ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
                  style={{ backgroundColor: preset }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">รายละเอียด</label>
            <textarea
              {...register('description')}
              rows={3}
              className="w-full px-7 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all text-gray-900 font-bold resize-none"
            />
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-gray-50">
            <Link href="/product" className="text-gray-400 font-black hover:text-gray-900 transition-colors uppercase text-xs tracking-widest">
              ยกเลิก
            </Link>
            <button
              type="submit"
              className="px-14 py-4 bg-blue-600 text-white font-black rounded-2xl shadow-[0_15px_35px_rgba(37,99,235,0.3)] hover:bg-blue-700 hover:scale-[1.05] active:scale-95 transition-all uppercase tracking-tighter"
            >
              บันทึกข้อมูล
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}