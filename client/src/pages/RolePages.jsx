import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'https://test-ltw-cuoiky.onrender.com/api';
const authHeader = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });

// 2. QUẢN LÝ PHÒNG & HỢP ĐỒNG (Phần 2: Hoàn thiện API)
export const ManageRoomsPage = () => {
  const [rooms, setRooms] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [form, setForm] = useState({ roomId: '', tenantId: '', startDate: '2026-11-01', endDate: '2027-11-01', deposit: 3000000, monthlyRent: 3000000 });
  const [tenantForm, setTenantForm] = useState({ fullName: '', email: '', phone: '', password: '123456' });
  const [msg, setMsg] = useState('');

  const loadData = async () => {
    const [rRes, cRes, tRes] = await Promise.all([
      axios.get(`${API}/rooms`),
      axios.get(`${API}/contracts`, authHeader()),
      axios.get(`${API}/users/tenants`, authHeader())
    ]);
    setRooms(rRes.data.data);
    setContracts(cRes.data.data);
    setTenants(tRes.data.data);
  };

  useEffect(() => { loadData(); }, []);

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/auth/register`, tenantForm);
      setMsg(`Đã thêm người thuê mới: ${tenantForm.fullName} (Mật khẩu: ${tenantForm.password})`);
      setTenantForm({ fullName: '', email: '', phone: '', password: '123456' });
      loadData(); 
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi thêm người thuê mới');
    }
  };

  const handleCreateContract = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API}/contracts`, form, authHeader());
      setMsg(res.data.message);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi tạo hợp đồng');
    }
  };

  const handleTerminate = async (id) => {
    await axios.patch(`${API}/contracts/${id}/terminate`, {}, authHeader());
    loadData();
  };

  return (
    <div className="space-y-6 text-slate-800">
      {msg && <div className="bg-blue-50 border border-blue-200 text-blue-800 p-2.5 rounded text-sm">{msg}</div>}
      <div className="bg-white border border-slate-200 p-4 rounded">
        <h2 className="font-bold mb-3">Tạo Hợp đồng mới (Chỉ áp dụng cho phòng Trống)</h2>
        <form onSubmit={handleCreateContract} className="grid grid-cols-1 md:grid-cols-5 gap-3 text-sm items-end">
          <div>
            <label className="block text-xs mb-1">Chọn phòng</label>
            <select required value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })} className="w-full border p-1.5 rounded">
              <option value="">-- Chọn phòng --</option>
              {rooms.map((r) => <option key={r._id} value={r._id}>{r.roomNumber} ({r.status})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs mb-1">Người thuê</label>
            <select required value={form.tenantId} onChange={(e) => setForm({ ...form, tenantId: e.target.value })} className="w-full border p-1.5 rounded">
              <option value="">-- Chọn người thuê --</option>
              {tenants.map((t) => <option key={t._id} value={t._id}>{t.fullName}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs mb-1">Giá thuê/tháng</label>
            <input type="number" value={form.monthlyRent} onChange={(e) => setForm({ ...form, monthlyRent: Number(e.target.value) })} className="w-full border p-1.5 rounded" />
          </div>
          <div>
            <label className="block text-xs mb-1">Tiền cọc</label>
            <input type="number" value={form.deposit} onChange={(e) => setForm({ ...form, deposit: Number(e.target.value) })} className="w-full border p-1.5 rounded" />
          </div>
          <button type="submit" className="bg-blue-700 text-white py-1.5 px-3 rounded">Ký hợp đồng</button>
        </form>
      </div>

      <div className="bg-white border border-slate-200 p-4 rounded">
        <h2 className="font-bold mb-3">Thêm hồ sơ Người thuê mới (Tạo tài khoản đăng nhập)</h2>
        <form onSubmit={handleCreateTenant} className="grid grid-cols-1 md:grid-cols-5 gap-3 text-sm items-end">
          <div>
            <label className="block text-xs mb-1">Họ và tên *</label>
            <input required placeholder="VD: Nguyễn Minh Tâm" value={tenantForm.fullName} onChange={(e) => setTenantForm({ ...tenantForm, fullName: e.target.value })} className="w-full border p-1.5 rounded" />
          </div>
          <div>
            <label className="block text-xs mb-1">Email đăng nhập *</label>
            <input type="email" required placeholder="tam.nguyen@gmail.com" value={tenantForm.email} onChange={(e) => setTenantForm({ ...tenantForm, email: e.target.value })} className="w-full border p-1.5 rounded" />
          </div>
          <div>
            <label className="block text-xs mb-1">Số điện thoại *</label>
            <input required placeholder="0912xxxxxx" value={tenantForm.phone} onChange={(e) => setTenantForm({ ...tenantForm, phone: e.target.value })} className="w-full border p-1.5 rounded" />
          </div>
          <div>
            <label className="block text-xs mb-1">Mật khẩu cấp *</label>
            <input required value={tenantForm.password} onChange={(e) => setTenantForm({ ...tenantForm, password: e.target.value })} className="w-full border p-1.5 rounded" />
          </div>
          <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white py-1.5 px-3 rounded font-medium">
            + Thêm người thuê
          </button>
        </form>
      </div>  

      <div className="bg-white border border-slate-200 p-4 rounded">
        <h2 className="font-bold mb-3">Danh sách Hợp đồng</h2>
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-slate-100"><th className="border p-2">Phòng</th><th className="border p-2">Người thuê</th><th className="border p-2">Giá thuê</th><th className="border p-2">Trạng thái</th><th className="border p-2">Thao tác</th></tr>
          </thead>
          <tbody>
            {contracts.map((c) => (
              <tr key={c._id}>
                <td className="border p-2 font-bold">{c.roomId?.roomNumber}</td>
                <td className="border p-2">{c.tenantId?.fullName} ({c.tenantId?.phone})</td>
                <td className="border p-2">{c.monthlyRent.toLocaleString('vi-VN')} đ</td>
                <td className="border p-2">{c.status}</td>
                <td className="border p-2 text-center">
                  {c.status === 'Hiệu lực' && (
                    <button onClick={() => handleTerminate(c._id)} className="bg-red-600 text-white text-xs px-2.5 py-1 rounded">
                      Kết thúc HĐ
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const DashboardPage = () => <div>Đang cập nhật Dashboard...</div>;
export const BulkUtilityPage = () => <div>Đang cập nhật Điện nước...</div>;
export const ManageRepairsPage = () => <div>Đang cập nhật Sửa chữa...</div>;
export const TenantPortalPage = () => <div>Đang cập nhật Cổng người thuê...</div>;