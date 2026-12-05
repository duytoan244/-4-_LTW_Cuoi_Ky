# Website Quản Lý Nhà Trọ

Ứng dụng web hỗ trợ quản lý hoạt động cho thuê nhà trọ toàn diện, phân tách rõ ràng hai vai trò **Chủ trọ (Landlord)** và **Người thuê (Tenant)**, kèm trang công khai cho khách tìm và đặt lịch xem phòng trống.

## 1. Link Triển Khai Trực Tuyến (Live Demo)
* **Frontend (Vercel):** https://5-ltw-cuoi-ky.vercel.app/
* **Backend API (Render):** https://5-ltw-cuoi-ky.onrender.com/

## 2. Công Nghệ Sử Dụng
* **Frontend:** React 19, Vite, React Router DOM, Tailwind CSS, Axios, Redux Toolkit.
* **Backend:** Node.js, Express.js, MongoDB & Mongoose, JSON Web Token (JWT), bcryptjs, dotenv, CORS.

## 3. Cấu Trúc Thư Mục
```text
├── client/          # Mã nguồn giao diện người dùng (React + Vite)
├── server/          # Mã nguồn Backend RESTful API (Node.js + Express)
│   ├── src/         # Config, Models, Controllers, Middlewares, Routes
│   └── seed.js      # Script khởi tạo dữ liệu mẫu ban đầu
└── README.md        # Tài liệu hướng dẫn cài đặt và vận hành
```

## 4. Hướng Dẫn Cài Đặt & Cấu Hình

### Bước 1: Clone mã nguồn về máy
```bash
git clone https://github.com/duytoan244/-5-_LTW_Cuoi_Ky.git
cd -5-_LTW_Cuoi_Ky
```

### Bước 2: Cài đặt thư viện cho Backend và Frontend
Mở 2 cửa sổ Terminal riêng biệt:

* **Terminal 1 (Backend):**
```bash
cd server
npm install
```

* **Terminal 2 (Frontend):**
```bash
cd client
npm install
```

### Bước 3: Cấu hình biến môi trường (`.env`)
Tạo tệp `.env` bên trong thư mục **`server/`** với nội dung:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/test
JWT_SECRET=chuoi_bi_mat_jwt_cua_ban
```


## 5. Cách Chạy Script Seed (Khởi Tạo Dữ Liệu Mẫu)
Để tạo sẵn dữ liệu mẫu gồm tài khoản chủ trọ, tài khoản người thuê, danh sách khu trọ, phòng trọ, hợp đồng và hóa đơn kỳ trước, chạy lệnh sau tại thư mục **`server/`**:

```bash
cd server
node seed.js
```
*(Khi terminal báo khởi tạo dữ liệu mẫu thành công là có thể đăng nhập bằng các tài khoản demo bên dưới).*


## 6. Hướng Dẫn Khởi Chạy Dự Án

1. **Chạy Backend Server** (tại thư mục `server/`):
```bash
npm run dev
```
Server chạy mặc định tại: `http://localhost:5000`

2. **Chạy Frontend Client** (tại thư mục `client/`):
```bash
npm run dev
```
Truy cập ứng dụng trên trình duyệt tại: `http://localhost:5173`

## 7. Tài Khoản Demo Theo Từng Vai Trò

| Vai trò | Họ và tên | Email đăng nhập | Mật khẩu | Quyền hạn chính |
| :--- | :--- | :--- | :--- | :--- |
| **Chủ trọ (`landlord`)** | Nguyễn Văn Hùng | `chunhatro.hung@gmail.com`  | `123456` | Quản lý phòng, tạo người thuê, lập/kết thúc hợp đồng, chốt điện nước & phát hành hóa đơn hàng loạt, xử lý sửa chữa, xem thống kê doanh thu. |
| **Người thuê (`tenant`)** | Lê Hoàng Nam | `nam.le@student.edu.vn` | `123456` | Xem chi tiết phòng & hợp đồng thuê, tra cứu hóa đơn hàng tháng, gửi yêu cầu sửa chữa sự cố. |
| **Người thuê (`tenant`)** | Trần Bùi Thanh Tùng | `tung.tran@student.edu.vn` | `123456` | Xem thông tin phòng P.201, theo dõi hóa đơn cá nhân và gửi yêu cầu sửa chữa. |
| **Khách (`guest`)** | *(Không cần đăng nhập)* | — | — | Xem danh sách phòng trống, lọc theo giá/diện tích và gửi thông tin hẹn xem phòng. |
