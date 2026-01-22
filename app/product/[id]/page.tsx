'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';

interface Product {
  _id: string;
  name: string;
  price: number;
  description?: string;
  colors?: string[];
  imageUrl?: string; 
}

export default function ProductDetail() {
  const params = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const API_URL = "http://localhost:3000"; 

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`${API_URL}/products/${params.id}`);
        setProduct(res.data);
      } catch (err) {
        setError('ไม่พบข้อมูลสินค้านี้ในระบบ');
      } finally {
        setLoading(false);
      }
    };
    if (params.id) fetchProduct();
  }, [params.id]);

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen bg-[#f3f4f6]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-600"></div>
    </div>
  );

  if (error || !product) return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#f3f4f6]">
      <div className="bg-white p-10 rounded-[2rem] shadow-xl text-center">
        <div className="text-red-500 text-5xl mb-4">⚠️</div>
        <div className="text-gray-800 text-xl font-black mb-6">{error || 'เกิดข้อผิดพลาด'}</div>
        <Link href="/product" className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 transition-all">
          กลับหน้าหลัก
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f3f4f6] py-12 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.1)] overflow-hidden border border-gray-50">
        
        {/* ส่วนแสดงรูปภาพสินค้า */}
        <div className="relative w-full h-[400px] bg-gray-100 flex items-center justify-center">
          {product.imageUrl ? (
            <img 
              src={`${API_URL}/uploads/${product.imageUrl}`} 
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 font-black">
              <span className="text-6xl mb-2">📦</span>
              <p>ไม่มีรูปภาพสินค้า</p>
            </div>
          )}
          {/* ป้ายราคามุมขวาบน */}
          <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-md px-6 py-3 rounded-2xl shadow-xl border border-white">
            <span className="text-xs font-black text-blue-600 uppercase tracking-widest block mb-1">ราคาขาย</span>
            <span className="text-3xl font-black text-gray-900">{product.price.toLocaleString()} ฿</span>
          </div>
        </div>

        <div className="p-10">
          {/* ส่วนหัวข้อและรหัสสินค้า */}
          <div className="mb-8">
            <h1 className="text-4xl font-black text-gray-900 leading-tight mb-2">{product.name}</h1>
            <div className="flex items-center gap-2">
               <span className="px-3 py-1 bg-gray-100 text-gray-500 text-xs font-bold rounded-lg uppercase tracking-wider">
                 ID: {product._id}
               </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* ฝั่งรายละเอียด */}
            <div className="space-y-8">
              <div>
                <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-4">รายละเอียดสินค้า</h2>
                <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 min-h-[150px]">
                  <p className="text-gray-900 text-lg leading-relaxed whitespace-pre-wrap font-bold">
                    {product.description || 'ไม่มีข้อมูลรายละเอียดสินค้า'}
                  </p>
                </div>
              </div>
            </div>

            {/* ฝั่งสีสินค้า */}
            <div className="space-y-8">
              {product.colors && product.colors.length > 0 && (
                <div>
                  <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-4">สีที่มีจำหน่าย</h2>
                  <div className="flex flex-wrap gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    {product.colors.map((color, index) => (
                      <div key={index} className="flex flex-col items-center gap-2 group">
                        <div 
                          className="w-10 h-10 rounded-full border-4 border-white shadow-md ring-1 ring-gray-200 transition-transform group-hover:scale-110"
                          style={{ backgroundColor: color }} // แสดงเป็นวงกลมสีจริงตามรหัสที่เก็บไว้
                        />
                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">
                          {color}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ปุ่มจัดการ */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-10 mt-10 border-t-2 border-gray-50">
            <Link 
              href="/product" 
              className="text-gray-400 font-black text-lg hover:text-gray-800 transition-colors flex items-center gap-2"
            >
              ← กลับไปหน้าคลังสินค้า
            </Link>
            <Link 
              href={`/product/edit/${product._id}`} 
              className="w-full sm:w-auto px-12 py-4 bg-blue-600 text-white font-black text-xl rounded-2xl shadow-[0_10px_25px_rgba(37,99,235,0.3)] hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all text-center"
            >
              แก้ไขข้อมูลสินค้า
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}