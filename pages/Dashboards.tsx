
import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  X, Trash2, Check, DollarSign, ShoppingBag, 
  Users, Layers, Plus, Ban, CheckCircle, Video, Upload, 
  BarChart3, Shield, Mail, PackageCheck, UserCircle, Store, Edit3, ImageIcon, Type, Link2, 
  TrendingUp, Clock, Wallet, ArrowUpRight, ChevronRight, AlertCircle
} from 'lucide-react';
import { Product, LensType, GlassCategory, Order, User, SiteSettings } from '../types';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

// --- SELLER DASHBOARD ---
export const SellerDashboard: React.FC = () => {
  const { products, setProducts, orders, user, siteSettings, updateSiteSettings, updateOrderStatus, t } = useAppContext();
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'finance' | 'settings'>('products');
  const [orderSubTab, setOrderSubTab] = useState<'pending' | 'history'>('pending');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isUpdatingBranding, setIsUpdatingBranding] = useState(false);
  
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Vision Original' as GlassCategory,
    brand: 'Vision',
    stock: '',
    image: '',
    lensType: ['normal'] as LensType[]
  });

  const [localSettings, setLocalSettings] = useState<SiteSettings>(siteSettings);

  useEffect(() => {
    setLocalSettings(siteSettings);
  }, [siteSettings]);

  const sellerOrders = useMemo(() => {
    if (!user) return [];
    // Filter pesanan milik seller ini atau pesanan default untuk demo
    return orders.filter(o => 
      o.sellerId === user.id || 
      (user.email === 'seller@gmail.com' && (o.sellerId === 'u2' || o.sellerId === 'seller1'))
    );
  }, [orders, user]);

  const sellerProducts = useMemo(() => 
    products.filter(p => 
      p.sellerId === user?.id || 
      (user?.email === 'seller@gmail.com' && (p.sellerId === 'u2' || p.sellerId === 'seller1'))
    ),
    [products, user]
  );

  // PESANAN BERDASARKAN SUB-TAB
  const filteredOrders = useMemo(() => {
    if (orderSubTab === 'pending') {
      return sellerOrders.filter(o => o.status === 'pending' || o.status === 'diproses' || o.status === 'dikirim');
    }
    return sellerOrders.filter(o => o.status === 'selesai' || o.status === 'ditolak');
  }, [sellerOrders, orderSubTab]);

  // LOGIKA KEUANGAN RIIL SINKRON
  const financeStats = useMemo(() => {
    const completedOrders = sellerOrders.filter(o => o.status === 'selesai');
    const pendingOrders = sellerOrders.filter(o => o.status === 'diproses' || o.status === 'pending' || o.status === 'dikirim');
    
    const availableBalance = completedOrders.reduce((acc, o) => acc + o.total, 0);
    const pendingBalance = pendingOrders.reduce((acc, o) => acc + o.total, 0);
    
    const chartData = [
      { name: 'Sen', value: availableBalance * 0.1 || 50000 },
      { name: 'Sel', value: availableBalance * 0.4 || 120000 },
      { name: 'Rab', value: availableBalance * 0.3 || 90000 },
      { name: 'Kam', value: availableBalance * 0.7 || 200000 },
      { name: 'Jum', value: availableBalance * 0.6 || 180000 },
      { name: 'Sab', value: availableBalance * 0.9 || 350000 },
      { name: 'Min', value: availableBalance || 400000 },
    ];

    return { availableBalance, pendingBalance, chartData, totalOrders: sellerOrders.length };
  }, [sellerOrders]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = parseInt(productForm.price.replace(/\D/g, '')) || 0;
    const numericStock = parseInt(productForm.stock.replace(/\D/g, '')) || 0;

    if (editingProductId) {
      setProducts(prev => prev.map(p => p.id === editingProductId ? { 
        ...p, name: productForm.name, description: productForm.description, 
        price: numericPrice, category: productForm.category, stock: numericStock, 
        image: productForm.image, lensType: productForm.lensType 
      } : p));
    } else {
      const newProduct: Product = { 
        id: 'p' + Math.random().toString(36).substr(2, 9), 
        name: productForm.name, description: productForm.description || 'Premium engineered eyewear.', 
        price: numericPrice, category: productForm.category, brand: 'Vision', 
        stock: numericStock, image: productForm.image, lensType: productForm.lensType, 
        sellerId: user?.id || 'u2' 
      };
      setProducts(prev => [newProduct, ...prev]);
    }
    setIsModalOpen(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const saveBranding = () => {
    setIsUpdatingBranding(true);
    updateSiteSettings(localSettings);
    setTimeout(() => {
      setIsUpdatingBranding(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    }, 800);
  };

  const updateCategory = (idx: number, field: string, val: string) => {
    const newCats = [...localSettings.categories];
    newCats[idx] = { ...newCats[idx], [field]: val };
    setLocalSettings({ ...localSettings, categories: newCats });
  };

  return (
    <div className="container mx-auto px-4 py-8 flex flex-col gap-10 bg-black min-h-screen animate-page-reveal">
      {showSuccess && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[2000] bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl animate-fly-down">
          BERHASIL DIPERBARUI
        </div>
      )}

      {/* Header Navigasi */}
      <div className="flex flex-col xl:flex-row justify-between items-start gap-8">
        <div className="flex items-center gap-6">
           <div className="w-14 h-14 bg-zinc-900 border border-zinc-800 rounded-3xl flex items-center justify-center">
              <div className="w-2.5 h-2.5 bg-blue-500 rounded-full shadow-[0_0_15px_#0071e3]"></div>
           </div>
           <div>
              <h1 className="text-4xl md:text-5xl font-black text-white uppercase italic leading-none">Vision Seller</h1>
              <p className="text-zinc-500 font-bold text-[10px] uppercase tracking-[0.3em] mt-2">Management Portal</p>
           </div>
        </div>

        <div className="flex bg-zinc-900/60 p-1.5 rounded-[2rem] border border-zinc-800 overflow-hidden w-full xl:w-auto shadow-2xl">
           {(['products', 'orders', 'finance', 'settings'] as const).map(t_id => (
             <button key={t_id} onClick={() => setActiveTab(t_id)} className={`flex-1 xl:flex-none px-8 py-3.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === t_id ? 'bg-white text-black shadow-lg' : 'text-zinc-500 hover:text-white'}`}>
               {t_id === 'settings' ? 'Branding' : t_id === 'finance' ? 'Keuangan' : t_id === 'orders' ? 'Pesanan' : 'Produk'}
             </button>
           ))}
        </div>
      </div>

      {activeTab === 'products' && (
        <div className="flex flex-col gap-8 animate-fly-up">
           <div className="flex justify-between items-center border-b border-zinc-800 pb-6">
              <h2 className="text-2xl font-black text-white uppercase italic">Inventaris</h2>
              <button onClick={() => { setEditingProductId(null); setIsModalOpen(true); }} className="px-8 py-4 bg-blue-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl">
                Tambah Unit <Plus size={16} />
              </button>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {sellerProducts.map(p => (
                 <div key={p.id} className="p-5 bg-zinc-900/40 rounded-[2.5rem] border border-zinc-800 group hover:border-blue-500/30 transition-all">
                    <img src={p.image} className="w-full aspect-square object-cover rounded-[1.8rem] mb-4 bg-black" alt={p.name} />
                    <h4 className="font-black text-white truncate">{p.name}</h4>
                    <p className="text-blue-500 font-black mt-1">Rp {p.price.toLocaleString('id-ID')}</p>
                    <div className="flex gap-2 mt-6">
                       <button onClick={() => { setEditingProductId(p.id); setProductForm({ ...p, price: p.price.toString(), stock: p.stock.toString() }); setIsModalOpen(true); }} className="flex-1 py-3 bg-zinc-800 text-white rounded-xl font-black text-[9px] uppercase">Edit</button>
                       <button onClick={() => setProducts(products.filter(x => x.id !== p.id))} className="p-3 text-red-500 bg-red-500/10 rounded-xl"><Trash2 size={16} /></button>
                    </div>
                 </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="flex flex-col gap-8 animate-fly-up">
           <div className="flex flex-col md:flex-row justify-between items-center gap-6 border-b border-zinc-800 pb-6">
              <h2 className="text-2xl font-black text-white uppercase italic">Manajemen Pesanan</h2>
              <div className="flex bg-zinc-900 p-1 rounded-2xl border border-zinc-800">
                 <button onClick={() => setOrderSubTab('pending')} className={`px-6 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${orderSubTab === 'pending' ? 'bg-blue-600 text-white' : 'text-zinc-500'}`}>Antrean</button>
                 <button onClick={() => setOrderSubTab('history')} className={`px-6 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${orderSubTab === 'history' ? 'bg-blue-600 text-white' : 'text-zinc-500'}`}>Riwayat</button>
              </div>
           </div>

           {filteredOrders.length === 0 ? (
             <div className="py-32 text-center border-2 border-dashed border-zinc-800 rounded-[3rem] text-zinc-600 flex flex-col items-center gap-4">
                <AlertCircle size={40} />
                <p className="font-black uppercase tracking-widest">Tidak ada pesanan di kategori ini.</p>
             </div>
           ) : (
             <div className="flex flex-col gap-4">
               {filteredOrders.map(o => (
                 <div key={o.id} className="p-8 bg-zinc-900/30 rounded-[2.5rem] border border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl hover:border-zinc-700 transition-all">
                    <div className="flex items-center gap-6">
                       <div className="w-20 h-20 bg-black rounded-2xl overflow-hidden border border-zinc-800 shrink-0">
                          <img src={o.items[0]?.image} className="w-full h-full object-cover" alt="Order" />
                       </div>
                       <div>
                          <p className="text-xl font-black text-white tracking-tight">Pesanan #{o.id}</p>
                          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">
                            {o.items.length} Item • Total Rp {o.total.toLocaleString('id-ID')}
                          </p>
                          <span className={`inline-block mt-3 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                             o.status === 'selesai' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                             o.status === 'pending' ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20' :
                             'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                          }`}>
                             Status: {o.status}
                          </span>
                       </div>
                    </div>
                    <div className="flex gap-3">
                       {o.status === 'pending' && <button onClick={() => updateOrderStatus(o.id, 'diproses')} className="px-8 py-4 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase shadow-lg shadow-blue-500/20 hover:scale-105 transition-all">Terima Pesanan</button>}
                       {o.status === 'diproses' && <button onClick={() => updateOrderStatus(o.id, 'dikirim')} className="px-8 py-4 bg-white text-black rounded-xl text-[10px] font-black uppercase hover:scale-105 transition-all">Kirim Unit</button>}
                       {o.status === 'dikirim' && <button onClick={() => updateOrderStatus(o.id, 'selesai')} className="px-8 py-4 bg-green-600 text-white rounded-xl text-[10px] font-black uppercase hover:scale-105 transition-all">Selesaikan (Simulasi)</button>}
                       <button onClick={() => window.location.hash = '#/chat'} className="p-4 bg-zinc-800 text-zinc-400 rounded-xl hover:text-white transition-all"><Mail size={18} /></button>
                    </div>
                 </div>
               ))}
             </div>
           )}
        </div>
      )}

      {activeTab === 'finance' && (
        <div className="flex flex-col gap-8 animate-fly-up">
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="p-10 bg-zinc-900/40 rounded-[3rem] border border-zinc-800 flex flex-col gap-4 shadow-2xl relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity"><Wallet size={80} /></div>
                 <p className="text-[10px] font-black uppercase text-zinc-500 tracking-[0.3em]">Saldo Cair (Tersedia)</p>
                 <h2 className="text-5xl font-black text-white tracking-tighter">Rp {financeStats.availableBalance.toLocaleString('id-ID')}</h2>
                 <div className="flex items-center gap-2 text-green-500 text-[10px] font-black uppercase tracking-widest mt-2">
                    <ArrowUpRight size={14} /> +12% dari bulan lalu
                 </div>
              </div>
              <div className="p-10 bg-zinc-900/40 rounded-[3rem] border border-zinc-800 flex flex-col gap-4 shadow-2xl">
                 <p className="text-[10px] font-black uppercase text-zinc-500 tracking-[0.3em]">Saldo Tertunda</p>
                 <h2 className="text-5xl font-black text-zinc-400 tracking-tighter">Rp {financeStats.pendingBalance.toLocaleString('id-ID')}</h2>
                 <div className="flex items-center gap-2 text-zinc-600 text-[10px] font-black uppercase tracking-widest mt-2">
                    <Clock size={14} /> Menunggu pesanan 'Selesai'
                 </div>
              </div>
              <div className="p-10 bg-blue-600 rounded-[3rem] flex flex-col gap-4 shadow-2xl shadow-blue-500/20">
                 <p className="text-[10px] font-black uppercase text-white/60 tracking-[0.3em]">Unit Terjual</p>
                 <h2 className="text-5xl font-black text-white tracking-tighter">{financeStats.totalOrders} Pcs</h2>
                 <button className="mt-auto w-full py-4 bg-white/20 hover:bg-white/30 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all">Tarik Dana</button>
              </div>
           </div>

           <div className="p-10 bg-zinc-900/40 rounded-[3.5rem] border border-zinc-800 flex flex-col gap-8">
              <h3 className="text-xl font-black text-white uppercase italic">Visualisasi Keuangan</h3>
              <div className="h-64 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={financeStats.chartData}>
                       <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#0071e3" stopOpacity={0.3}/>
                             <stop offset="95%" stopColor="#0071e3" stopOpacity={0}/>
                          </linearGradient>
                       </defs>
                       <Tooltip 
                         contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '12px', fontSize: '10px', color: '#fff' }}
                       />
                       <Area type="monotone" dataKey="value" stroke="#0071e3" fillOpacity={1} fill="url(#colorValue)" strokeWidth={4} />
                    </AreaChart>
                 </ResponsiveContainer>
              </div>
           </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="flex flex-col gap-12 animate-fly-up">
           <div className="p-10 bg-zinc-900/40 rounded-[3.5rem] border border-zinc-800 flex flex-col gap-10">
              <h3 className="text-2xl font-black text-white uppercase italic">Kustomisasi Halaman Depan</h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                 {localSettings.categories.map((cat, idx) => (
                    <div key={idx} className="p-6 bg-black rounded-[2.5rem] border border-zinc-800 flex flex-col gap-5">
                       <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest">KATEGORI {idx + 1}</p>
                       <div className="flex flex-col gap-2">
                          <label className="text-[8px] font-bold text-zinc-500 uppercase">Judul</label>
                          <input type="text" value={cat.title} onChange={e => updateCategory(idx, 'title', e.target.value)} className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white text-xs" />
                       </div>
                       <div className="flex flex-col gap-2">
                          <label className="text-[8px] font-bold text-zinc-500 uppercase flex items-center gap-1"><Link2 size={10} /> Link Internal</label>
                          <input type="text" value={cat.category} onChange={e => updateCategory(idx, 'category', e.target.value)} className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-blue-400 text-[10px]" />
                       </div>
                       <div className="flex flex-col gap-2">
                          <label className="text-[8px] font-bold text-zinc-500 uppercase">Deskripsi Produk</label>
                          <textarea rows={3} value={cat.description} onChange={e => updateCategory(idx, 'description', e.target.value)} className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white text-[10px] resize-none" />
                       </div>
                       <div className="aspect-[4/3] rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900">
                          <img src={cat.img} className="w-full h-full object-cover opacity-40" />
                       </div>
                    </div>
                 ))}
              </div>
           </div>

           <button onClick={saveBranding} disabled={isUpdatingBranding} className="w-full py-8 bg-blue-600 text-white rounded-[2.5rem] font-black uppercase text-sm tracking-[0.4em] shadow-2xl active:scale-95 transition-all mb-10">
              {isUpdatingBranding ? 'SEDANG MENERBITKAN...' : 'TERBITKAN PERUBAHAN'}
           </button>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/95 backdrop-blur-3xl">
          <div className="bg-[#0c0c0c] w-full max-w-lg rounded-[2.5rem] border border-zinc-800 overflow-hidden shadow-2xl">
            <div className="p-8 flex justify-between items-center border-b border-zinc-800">
              <h2 className="text-2xl font-black text-white uppercase italic">{editingProductId ? 'Edit Unit' : 'Unit Baru'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white p-2 bg-white/5 rounded-full"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-10 flex flex-col gap-6">
              <input required value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} className="w-full px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-black text-lg" placeholder="Nama Produk" />
              <input required value={productForm.image} onChange={e => setProductForm({...productForm, image: e.target.value})} className="w-full px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-bold" placeholder="URL Foto Produk" />
              <div className="grid grid-cols-2 gap-4">
                 <input required value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} className="w-full px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-bold" placeholder="Harga" />
                 <input required value={productForm.stock} onChange={e => setProductForm({...productForm, stock: e.target.value})} className="w-full px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-bold" placeholder="Stok" />
              </div>
              <button type="submit" className="w-full py-6 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-lg">PUBLISH SEKARANG</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// --- ADMIN DASHBOARD ---
export const AdminDashboard: React.FC = () => {
  const { products, setProducts, orders, registeredUsers, setRegisteredUsers, siteSettings, updateSiteSettings, updateOrderStatus } = useAppContext();
  const [activeTab, setActiveTab] = useState<'overview' | 'catalog' | 'orders' | 'users' | 'media'>('overview');
  const [localSettings, setLocalSettings] = useState<SiteSettings>(siteSettings);

  const totalRevenue = useMemo(() => orders.filter(o => o.status === 'selesai').reduce((a, b) => a + b.total, 0), [orders]);

  const toggleUserBlock = (targetId: string) => {
    setRegisteredUsers(prev => prev.map(u => u.id === targetId ? { ...u, isBlocked: !u.isBlocked } : u));
  };

  const changeUserRole = (targetId: string, role: any) => {
    setRegisteredUsers(prev => prev.map(u => u.id === targetId ? { ...u, role } : u));
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 p-6 md:p-12 animate-page-reveal">
      <div className="flex flex-col lg:flex-row justify-between items-start gap-10 mb-16">
        <div className="flex items-center gap-6">
           <div className="w-16 h-16 bg-blue-600 rounded-[2rem] flex items-center justify-center text-white shadow-2xl">
              <Shield size={32} />
           </div>
           <div>
              <h1 className="text-5xl font-black uppercase tracking-tighter italic">Vision Admin</h1>
              <p className="text-zinc-500 font-black uppercase text-[10px] tracking-[0.4em] mt-2">Core System Access</p>
           </div>
        </div>

        <div className="flex bg-zinc-900/60 p-1.5 rounded-[2.5rem] border border-zinc-800 shadow-2xl overflow-x-auto w-full lg:w-auto hide-scrollbar">
           {[
             { id: 'overview', label: 'Dashboard', icon: BarChart3 },
             { id: 'catalog', label: 'Katalog', icon: Layers },
             { id: 'orders', label: 'Pesanan', icon: ShoppingBag },
             { id: 'users', label: 'Pengguna', icon: Users },
             { id: 'media', label: 'Aset Media', icon: Video }
           ].map(t => (
             <button key={t.id} onClick={() => setActiveTab(t.id as any)} className={`flex items-center gap-2.5 px-8 py-4 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === t.id ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'}`}>
               <t.icon size={14} /> {t.label}
             </button>
           ))}
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fly-up">
           {[
             { label: 'Revenue Platform', val: `Rp ${totalRevenue.toLocaleString('id-ID')}`, icon: DollarSign },
             { label: 'Total Unit', val: products.length, icon: Layers },
             { label: 'Total Transaksi', val: orders.length, icon: PackageCheck },
             { label: 'User Terdaftar', val: registeredUsers.length, icon: UserCircle }
           ].map((s, i) => (
             <div key={i} className="p-8 bg-zinc-900/40 rounded-[3rem] border border-zinc-800 flex flex-col gap-4">
                <div className="w-12 h-12 rounded-2xl bg-zinc-800 flex items-center justify-center text-blue-500"><s.icon size={24} /></div>
                <div><p className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">{s.label}</p><p className="text-3xl font-black text-white tracking-tighter mt-1">{s.val}</p></div>
             </div>
           ))}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="flex flex-col gap-8 animate-fly-up">
           <h2 className="text-3xl font-black uppercase italic border-b border-zinc-800 pb-6">Manajemen Pengguna</h2>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {registeredUsers.map(u => (
                 <div key={u.id} className={`p-8 bg-zinc-900/30 rounded-[3rem] border transition-all ${u.isBlocked ? 'border-red-900/50 bg-red-950/10' : 'border-zinc-800'}`}>
                    <div className="flex items-center gap-5 mb-6">
                       <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-black ${u.isBlocked ? 'bg-red-600' : 'bg-blue-600'}`}>{u.name[0]}</div>
                       <div><h4 className="font-black text-lg text-white">{u.name}</h4><span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{u.role}</span></div>
                    </div>
                    <div className="flex flex-col gap-3">
                       <select 
                         value={u.role} 
                         onChange={(e) => changeUserRole(u.id, e.target.value)} 
                         className="w-full py-3 bg-black border border-zinc-800 rounded-xl text-xs font-bold text-zinc-400"
                       >
                         <option value="customer">Customer</option>
                         <option value="seller">Seller</option>
                         <option value="admin">Admin</option>
                       </select>
                       <button onClick={() => toggleUserBlock(u.id)} className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${u.isBlocked ? 'bg-green-600 text-white shadow-xl' : 'bg-zinc-800 text-white hover:bg-red-600'}`}>
                          {u.isBlocked ? 'Buka Blokir' : 'Blokir User'}
                       </button>
                    </div>
                 </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'media' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-fly-up">
           <div className="p-12 bg-zinc-900/40 rounded-[4rem] border border-zinc-800 flex flex-col gap-10">
              <h3 className="text-3xl font-black uppercase italic">Master Media 3 Fase (VR)</h3>
              <div className="flex flex-col gap-6">
                 <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-zinc-500 uppercase">Fase 1 (GIF/URL)</label>
                    <input type="text" value={localSettings.vrAnimationUrl} onChange={e => setLocalSettings({...localSettings, vrAnimationUrl: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-black border border-zinc-800 text-white font-bold text-xs" />
                 </div>
                 <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-zinc-500 uppercase">Fase 2 (GIF/URL)</label>
                    <input type="text" value={localSettings.vrAnimationUrl2} onChange={e => setLocalSettings({...localSettings, vrAnimationUrl2: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-black border border-zinc-800 text-white font-bold text-xs" />
                 </div>
                 <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-zinc-500 uppercase">Fase 3 (GIF/URL)</label>
                    <input type="text" value={localSettings.vrAnimationUrl3} onChange={e => setLocalSettings({...localSettings, vrAnimationUrl3: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-black border border-zinc-800 text-white font-bold text-xs" />
                 </div>
              </div>
              <button onClick={() => { updateSiteSettings(localSettings); alert("Aset Media Diperbarui!"); }} className="py-8 bg-blue-600 text-white rounded-[2rem] font-black uppercase text-xs tracking-[0.3em] shadow-xl hover:scale-[1.02] transition-all">SIMPAN ASET MEDIA</button>
           </div>
           <div className="p-12 bg-zinc-900/40 rounded-[4rem] border border-zinc-800 flex flex-col gap-6">
              <h3 className="text-3xl font-black uppercase italic">Pratinjau Aset</h3>
              <div className="grid grid-cols-3 gap-4">
                 <div className="relative group">
                    <img src={localSettings.vrAnimationUrl} className="w-full aspect-square object-cover rounded-2xl border border-zinc-800" />
                    <span className="absolute bottom-2 left-2 text-[8px] bg-black/60 px-2 py-1 rounded-md text-white">F1</span>
                 </div>
                 <div className="relative group">
                    <img src={localSettings.vrAnimationUrl2} className="w-full aspect-square object-cover rounded-2xl border border-zinc-800" />
                    <span className="absolute bottom-2 left-2 text-[8px] bg-black/60 px-2 py-1 rounded-md text-white">F2</span>
                 </div>
                 <div className="relative group">
                    <img src={localSettings.vrAnimationUrl3} className="w-full aspect-square object-cover rounded-2xl border border-zinc-800" />
                    <span className="absolute bottom-2 left-2 text-[8px] bg-black/60 px-2 py-1 rounded-md text-white">F3</span>
                 </div>
              </div>
              <div className="flex flex-col gap-2 mt-4">
                 <label className="text-[10px] font-black text-zinc-500 uppercase">Video Promo Utama</label>
                 <input type="text" value={localSettings.promoVideoUrl} onChange={e => setLocalSettings({...localSettings, promoVideoUrl: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-black border border-zinc-800 text-white font-bold text-xs" />
              </div>
           </div>
        </div>
      )}

      {activeTab === 'catalog' && (
        <div className="flex flex-col gap-8 animate-fly-up">
           <h2 className="text-3xl font-black uppercase italic border-b border-zinc-800 pb-6">Global Catalog Audit</h2>
           <div className="overflow-x-auto">
              <table className="w-full text-left">
                 <thead className="text-[10px] font-black uppercase text-zinc-500 border-b border-zinc-800">
                    <tr><th className="py-6 px-4">Info Produk</th><th className="py-6 px-4">Kategori</th><th className="py-6 px-4">Harga</th><th className="py-6 px-4 text-right">Aksi</th></tr>
                 </thead>
                 <tbody className="divide-y divide-zinc-800/50">
                    {products.map(p => (
                       <tr key={p.id} className="hover:bg-zinc-900/30 transition-colors">
                          <td className="py-6 px-4 font-black flex items-center gap-4"><img src={p.image} className="w-10 h-10 rounded-lg object-cover" /> {p.name}</td>
                          <td className="py-6 px-4 text-xs font-bold text-zinc-400">{p.category}</td>
                          <td className="py-6 px-4 font-black text-blue-500">Rp {p.price.toLocaleString('id-ID')}</td>
                          <td className="py-6 px-4 text-right"><button onClick={() => setProducts(products.filter(x => x.id !== p.id))} className="text-red-500 hover:bg-red-500/10 p-2 rounded-lg transition-all"><Trash2 size={16} /></button></td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="flex flex-col gap-6 animate-fly-up">
           <h2 className="text-3xl font-black uppercase italic border-b border-zinc-800 pb-6">Log Transaksi Sistem</h2>
           {orders.length === 0 ? (
             <div className="py-20 text-center text-zinc-600 font-bold uppercase">Belum ada pesanan sistem.</div>
           ) : (
             orders.map(o => (
               <div key={o.id} className="p-8 bg-zinc-900/30 rounded-[2.5rem] border border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="flex items-center gap-6">
                     <div className="w-14 h-14 bg-black rounded-2xl flex items-center justify-center text-blue-500 border border-zinc-800"><ShoppingBag size={24} /></div>
                     <div><span className="text-xl font-black text-white">Order #{o.id}</span><p className="text-[10px] font-black uppercase text-zinc-500 mt-1">Status: {o.status} • Total: Rp {o.total.toLocaleString('id-ID')}</p></div>
                  </div>
                  <div className="flex gap-3">
                     {o.status === 'pending' && <button onClick={() => updateOrderStatus(o.id, 'diproses')} className="px-6 py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase">Verifikasi</button>}
                     {o.status === 'diproses' && <button onClick={() => updateOrderStatus(o.id, 'dikirim')} className="px-6 py-3 bg-white text-black rounded-xl text-[10px] font-black uppercase">Kirim</button>}
                  </div>
               </div>
             ))
           )}
        </div>
      )}
    </div>
  );
};
