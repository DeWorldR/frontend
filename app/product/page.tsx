'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import axios from 'axios';

interface Product {
  _id: string;
  name: string;
  price: number;
  description?: string;
  imageUrl?: string;
  colors?: string[]; // เก็บรายการรหัสสี (Hex) หรือชื่อสีสากล
}

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const API_URL = "http://localhost:3000";

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/products/search`, {
        params: {
          name: searchTerm || undefined,
          min: minPrice || undefined,
          max: maxPrice || undefined
        }
      });
      setProducts(res.data);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, minPrice, maxPrice]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchProducts();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [fetchProducts]);

  const handleDelete = async (_id: string) => {
    if (confirm('คุณแน่ใจหรือไม่ที่จะลบสินค้านี้?')) {
      try {
        await axios.delete(`${API_URL}/products/${_id}`);
        fetchProducts();
      } catch (err) {
        alert('ไม่สามารถลบข้อมูลได้');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-10 gap-4">
          <div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase">คลังสินค้า</h1>
            <div className="h-1.5 w-12 bg-blue-600 mt-2 rounded-full"></div>
          </div>
          <Link
            href="/product/create"
            className="inline-flex items-center px-10 py-4 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 transition-all shadow-[0_15px_35px_rgba(37,99,235,0.25)] hover:scale-105 active:scale-95"
          >
            <span className="mr-2 text-xl">+</span> เพิ่มสินค้าใหม่
          </Link>
        </div>

        {/* 🔍 Search Bar Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10 bg-white p-8 rounded-[2.5rem] shadow-[0_10px_50px_rgba(0,0,0,0.03)] border border-gray-50">
          <div className="md:col-span-2 space-y-2">
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">ค้นหาชื่อสินค้า</label>
            <input
              type="text"
              placeholder="ค้นหา..."
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">ราคาต่ำสุด</label>
            <input
              type="number"
              placeholder="MIN"
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-2">ราคาสูงสุด</label>
            <input
              type="number"
              placeholder="MAX"
              className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all font-bold text-gray-900 placeholder:text-gray-300"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
        </div>

        {/* Product Table */}
        <div className="bg-white shadow-[0_20px_60px_rgba(0,0,0,0.05)] rounded-[3rem] overflow-hidden border border-gray-100 relative">
          {loading && (
            <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] z-10 flex items-center justify-center">
               <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-600"></div>
            </div>
          )}
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-10 py-7 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">รูปภาพ</th>
                  <th className="px-10 py-7 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">ข้อมูลสินค้า</th>
                  <th className="px-10 py-7 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">ราคา</th>
                  <th className="px-10 py-7 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.length > 0 ? (
                  products.map((item) => (
                    <tr key={item._id} className="hover:bg-blue-50/30 transition-all group">
                      <td className="px-10 py-6">
                        <div className="w-20 h-20 rounded-[1.5rem] overflow-hidden border-2 border-white shadow-lg bg-gray-50">
                          {item.imageUrl ? (
                            <img 
                              src={`${API_URL}/uploads/${item.imageUrl}`} 
                              alt={item.name}
                              className="w-full h-full object-cover group-hover:scale-115 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-300 font-black">NO IMG</div>
                          )}
                        </div>
                      </td>

                      <td className="px-10 py-6">
                        <Link
                          href={`/product/${item._id}`}
                          className="text-gray-900 font-black text-xl hover:text-blue-600 transition-colors block leading-none"
                        >
                          {item.name}
                        </Link>
                        
                        {/* --- ส่วนแสดงวงกลมสีจริง --- */}
                        {item.colors && item.colors.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-4">
                            {item.colors.map((color, idx) => (
                              <div key={idx} className="group/color relative">
                                <div 
                                  className="w-5 h-5 rounded-full border border-gray-200 shadow-sm transition-transform hover:scale-125 cursor-help"
                                  style={{ backgroundColor: color }} // ดึงค่าสีจริงมาแสดง
                                  title={color}
                                />
                                {/* Tooltip บอกชื่อสี */}
                                <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[8px] px-2 py-1 rounded opacity-0 group-hover/color:opacity-100 transition-opacity pointer-events-none uppercase font-black whitespace-nowrap z-20">
                                  {color}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                        
                        {item.description && (
                          <p className="text-gray-400 text-[11px] mt-2 font-bold">{item.description}</p>
                        )}
                      </td>

                      <td className="px-10 py-6">
                        <span className="text-blue-600 font-black text-2xl tracking-tighter">
                          {item.price.toLocaleString()}
                        </span>
                        <span className="text-gray-300 text-[10px] font-black ml-1 uppercase">THB</span>
                      </td>

                      <td className="px-10 py-6 text-right space-x-3">
                        <Link
                          href={`/product/edit/${item._id}`}
                          className="inline-flex items-center px-5 py-2.5 bg-white text-amber-500 text-xs font-black rounded-xl border border-amber-50 hover:bg-amber-50 hover:border-amber-200 transition-all shadow-sm"
                        >
                          แก้ไข
                        </Link>
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="inline-flex items-center px-5 py-2.5 bg-white text-red-500 text-xs font-black rounded-xl border border-red-50 hover:bg-red-50 hover:border-red-100 transition-all shadow-sm"
                        >
                          ลบ
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-10 py-40 text-center">
                      <div className="text-5xl mb-4">📦</div>
                      <p className="text-gray-400 font-black text-lg uppercase tracking-widest">ไม่พบสินค้า</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}